# Paints the city textures used by build_scene.py (system Python, Pillow + numpy):
#   python blender/make_textures.py
# Writes into blender/textures/:
#   facade_base.jpg  facade_emit.jpg   tower facades, 8 x 8 windows per tile
#   skyline.jpg                        night panorama (equirectangular, horizon
#                                      at mid-height): the backdrop and the
#                                      web's reflection map
#   road.jpg                           asphalt with lane markings
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent / "textures"
OUT.mkdir(exist_ok=True)
rng = random.Random(7)
nrng = np.random.default_rng(7)


def noise(h, w, amp):
    return nrng.normal(0, amp, (h, w, 1))


def save(arr, name, quality=88, blur=0.0):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur))
    im.save(OUT / name, quality=quality, optimize=True, progressive=True)
    print(name, (OUT / name).stat().st_size // 1024, "KB")


# --------------------------------------------------------------------------
# Facade tile
# --------------------------------------------------------------------------
def facade():
    S, N = 1024, 8
    cell = S // N
    base = np.zeros((S, S, 3), np.float32)
    emit = np.zeros((S, S, 3), np.float32)
    base[:] = (34, 36, 40)  # aluminium frame
    warm = [(255, 190, 120), (255, 205, 150), (255, 222, 180), (250, 232, 205)]
    for r in range(N):
        # Spandrel band (floor edge) under each row of windows.
        y0 = r * cell
        base[y0 + cell - 18 : y0 + cell, :] = (22, 23, 26)
        for c in range(N):
            x0 = c * cell
            wx0, wx1, wy0, wy1 = x0 + 8, x0 + cell - 8, y0 + 10, y0 + cell - 22
            h = wy1 - wy0
            grad = np.linspace(1.0, 0.7, h)[:, None, None]
            tint = np.array((14, 18, 26)) * rng.uniform(0.8, 1.25)
            base[wy0:wy1, wx0:wx1] = tint * grad
            if rng.random() < 0.25:  # sky reflection streak
                streak = np.clip(1 - np.abs(np.linspace(-1, 1, wx1 - wx0) - rng.uniform(-0.5, 0.5)) * 3, 0, 1)
                base[wy0:wy1, wx0:wx1] += streak[None, :, None] * np.array((10, 13, 20))
            roll = rng.random()
            if roll < 0.1:  # lit room
                green = rng.random() < 0.22  # some rooms lit green (LED strips, screens)
                tone = rng.choice(((150, 235, 100), (120, 210, 120), (185, 245, 140))) if green else rng.choice(warm)
                col = np.array(tone, np.float32) * rng.uniform(0.55, 1.0)
                light = np.linspace(1.0, 0.55, h)[:, None, None]  # ceiling light falls off downward
                win = col * light
                blind = rng.random()
                if blind < 0.35:  # roller blind part-way down
                    bh = int(h * rng.uniform(0.2, 0.7))
                    win[:bh] *= 0.35
                elif blind < 0.6:  # curtains at the sides
                    cw = int((wx1 - wx0) * rng.uniform(0.12, 0.3))
                    win[:, :cw] *= 0.3
                    win[:, -cw:] *= 0.3
                emit[wy0:wy1, wx0:wx1] = win
                base[wy0:wy1, wx0:wx1] = win * 0.25
            elif roll < 0.13:  # screen glow deep in a dark room
                emit[wy0:wy1, wx0:wx1] = np.array((60, 110, 60)) * rng.uniform(0.2, 0.45)
    # Thin mullion in the middle of each window.
    for c in range(N):
        x = c * cell + cell // 2
        base[:, x - 2 : x + 2] = (30, 32, 36)
        emit[:, x - 2 : x + 2] *= 0.1
    base += noise(S, S, 1.6)
    save(base, "facade_base.jpg", blur=0.6)
    save(emit, "facade_emit.jpg", blur=0.8)


# --------------------------------------------------------------------------
# Night skyline panorama
# --------------------------------------------------------------------------
def skyline():
    W, H = 8192, 2048
    px_per_deg = H / 180.0
    horizon = H // 2
    y = np.arange(H)[:, None]
    elev = (horizon - y) / px_per_deg  # degrees above the horizon
    zenith = np.array((10, 13, 24), np.float32)
    mid = np.array((26, 30, 48), np.float32)
    glow = np.array((120, 88, 66), np.float32)  # sodium haze over the city
    t_mid = np.clip(elev / 40.0, 0, 1)
    sky = mid * (1 - t_mid) + zenith * t_mid
    haze = np.exp(-np.clip(elev, 0, None) / 4.5)
    sky = sky * (1 - haze) + glow * haze
    sky = np.where(elev < 0, np.array((9, 9, 11), np.float32) * np.exp(elev / 12.0) + 4, sky)
    img = np.broadcast_to(sky[:, None, :], (H, W, 3)).astype(np.float32).copy()
    img += noise(H, W, 1.2)
    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(pil)

    def layer(min_deg, max_deg, colour, lit_p, lit_scale, win, density, red_p):
        x = 0
        while x < W:
            w = int(rng.uniform(18, 70) * density)
            h_deg = rng.uniform(min_deg, max_deg) * (1.6 if rng.random() < 0.08 else 1.0)
            top = int(horizon - h_deg * px_per_deg)
            d.rectangle((x, top, x + w, horizon + 4), fill=colour)
            # Window dots.
            for wy in range(top + 3, horizon - 2, win[1] + 2):
                for wx in range(x + 2, x + w - 2, win[0] + 2):
                    if rng.random() < lit_p:
                        c = rng.choice(((255, 196, 130), (255, 214, 168), (235, 225, 210)))
                        k = rng.uniform(0.35, 1.0) * lit_scale
                        d.rectangle((wx, wy, wx + win[0] - 1, wy + win[1] - 1), fill=tuple(int(v * k) for v in c))
            if rng.random() < red_p:
                d.rectangle((x + w // 2 - 1, top - 3, x + w // 2 + 1, top - 1), fill=(255, 60, 50))
            x += w + int(rng.uniform(-6, 10))

    layer(2.0, 6.5, (34, 30, 36), 0.05, 0.45, (2, 2), 1.4, 0.0)  # far, hazy
    layer(2.5, 9.0, (16, 16, 21), 0.05, 0.7, (2, 3), 1.0, 0.03)  # mid
    layer(4.0, 14.0, (9, 10, 13), 0.055, 1.0, (3, 4), 1.2, 0.06)  # near
    arr = np.asarray(pil.filter(ImageFilter.GaussianBlur(0.7)), np.float32)
    add_moon_halo(arr, W, H)
    # Haze in front of the skyline base.
    base_haze = np.exp(-np.abs(elev) / 1.6)
    arr = arr * (1 - 0.35 * base_haze[:, :, None]) + glow * 0.35 * base_haze[:, :, None]
    save(arr, "skyline.jpg", quality=84)  # website: crisp stars and moon are geometry
    add_stars(arr, W, H)
    save(arr, "skyline_blender.jpg", quality=84)  # Blender preview only
    import json

    (OUT / "sky.json").write_text(json.dumps({"moon_dir": MOON_DIR, "moon_radius_deg": MOON_RADIUS_DEG}))


# Moon direction in Blender world space (x right, y into the city, z up):
# to the right of the tower and above the neighbours in the opening shot.
MOON_DIR = (0.2823, 0.8688, 0.4067)
MOON_RADIUS_DEG = 1.15  # drawn larger than life, as film moons are


def to_pixel(d, W, H):
    """Blender's equirectangular mapping: direction -> (column, row)."""
    import math

    x, y, z = d
    u = 0.5 - math.atan2(y, x) / (2 * math.pi)  # +X sits at the image centre
    v = math.atan2(z, math.hypot(x, y)) / math.pi + 0.5
    return u * W, (1 - v) * H


def add_stars(arr, W, H):
    px_per_deg = H / 180.0
    for _ in range(1100):
        e = rng.uniform(12, 85)
        cx, cy = rng.uniform(2, W - 6), H / 2 - e * px_per_deg
        b = rng.uniform(70, 230) * min(1.0, (e - 12) / 18)
        r = 1.6 if rng.random() < 0.08 else 0.8
        y0, x0 = int(cy - 2), int(cx - 2)
        yy, xx = np.mgrid[y0 : y0 + 5, x0 : x0 + 5]
        g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * r * r)) * b
        arr[y0 : y0 + 5, x0 : x0 + 5] += g[:, :, None] * np.array((0.92, 0.96, 1.0))


def add_moon_halo(arr, W, H):
    """Only the glow around the moon: the disc itself is a mesh, so it stays sharp."""
    import math

    px_per_deg = H / 180.0
    mx, my = to_pixel(MOON_DIR, W, H)
    el = math.radians((H / 2 - my) / px_per_deg)
    sx = W / 360.0 / math.cos(el)
    R = MOON_RADIUS_DEG
    pad_y, pad_x = int(R * 9 * px_per_deg), int(R * 9 * sx)
    y0, y1, x0, x1 = int(my - pad_y), int(my + pad_y), int(mx - pad_x), int(mx + pad_x)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dist = np.hypot((xx - mx) / sx, (yy - my) / px_per_deg)
    halo = np.exp(-np.clip(dist - R, 0, None) / (R * 1.6)) * 0.3 + np.exp(-np.clip(dist - R, 0, None) / (R * 5)) * 0.1
    arr[y0:y1, x0:x1] += halo[:, :, None] * np.array((165, 175, 170))


def moon_surface():
    S = 512
    base = np.full((S, S), 0.86, np.float32)
    for k, (n, blur, amp) in enumerate(((6, 40, 0.16), (14, 14, 0.08), (40, 4, 0.05))):
        m = Image.fromarray(nrng.integers(0, 255, (n, n), dtype=np.uint8)).resize((S, S), Image.BICUBIC)
        base -= (np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255.0 - 0.5) * amp * 2
    for _ in range(60):  # small craters
        cx, cy, r = rng.uniform(0, S), rng.uniform(0, S), rng.uniform(3, 14)
        yy, xx = np.mgrid[0:S, 0:S]
        d = np.hypot(xx - cx, yy - cy) / r
        base -= np.exp(-((d - 0.8) ** 2) * 12) * 0.05 - np.exp(-(d**2) * 3) * 0.03
    rgb = np.clip(base, 0, 1)[:, :, None] * np.array((238, 240, 232))
    save(rgb, "moon.jpg", blur=0.5)


def concrete():
    S = 1024
    arr = np.full((S, S), 0.5, np.float32)
    for n, blur, amp in ((8, 60, 0.18), (32, 12, 0.08), (256, 1.2, 0.05)):
        m = Image.fromarray(nrng.integers(0, 255, (n, n), dtype=np.uint8)).resize((S, S), Image.BICUBIC)
        arr += (np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255.0 - 0.5) * amp * 2
    for _ in range(140):  # air pockets
        x, y = rng.randrange(S), rng.randrange(S)
        arr[max(0, y - 1) : y + 2, max(0, x - 1) : x + 2] -= rng.uniform(0.05, 0.15)
    v = np.clip(arr, 0, 1) * 255
    save(np.repeat(v[:, :, None], 3, axis=2), "concrete.jpg", quality=86)


def _font(size, bold=True):
    from PIL import ImageFont

    for name in (("bahnschrift.ttf", "arialbd.ttf") if bold else ("consola.ttf", "arial.ttf")):
        try:
            return ImageFont.truetype(f"C:/Windows/Fonts/{name}", size)
        except OSError:
            continue
    return ImageFont.load_default()


def posters():
    """Three monochrome prints for the studio wall (one carries the lime)."""
    W, H = 600, 840
    ink, paper, lime = (16, 17, 16), (226, 226, 220), (200, 255, 0)
    # 1: big type
    im = Image.new("RGB", (W, H), paper)
    d = ImageDraw.Draw(im)
    for i, word in enumerate(("FORM", "FOLLOWS", "FUNCTION")):
        d.text((40, 60 + i * 150), word, font=_font(104 if i != 1 else 84), fill=ink)
    d.line((40, 640, W - 40, 640), fill=ink, width=3)
    d.text((40, 660), "STUDY 01  /  GRID AND TYPE", font=_font(22, False), fill=ink)
    im.save(OUT / "poster_type.jpg", quality=88)
    # 2: dark print, circle grid with one lime dot
    im = Image.new("RGB", (W, H), ink)
    d = ImageDraw.Draw(im)
    for r in range(6):
        for c in range(4):
            x, y = 90 + c * 140, 110 + r * 115
            col = lime if (r, c) == (2, 1) else (70, 72, 70)
            d.ellipse((x - 34, y - 34, x + 34, y + 34), outline=col, width=3, fill=lime if col == lime else None)
    d.text((40, 780), "SYSTEMS", font=_font(30), fill=paper)
    im.save(OUT / "poster_dots.jpg", quality=88)
    # 3: architectural line study
    im = Image.new("RGB", (W, H), (190, 192, 186))
    d = ImageDraw.Draw(im)
    for k in range(0, 600, 22):
        d.line((0, H - 120 - k * 0.6, k, 0), fill=(60, 62, 60), width=1)
    d.rectangle((40, H - 150, W - 40, H - 40), fill=(190, 192, 186))
    d.text((40, H - 130), "STRUCTURE", font=_font(52), fill=ink)
    im.save(OUT / "poster_lines.jpg", quality=88)
    print("posters done")


def code_screen():
    """A dark editor for the second monitor."""
    W, H = 1024, 576
    im = Image.new("RGB", (W, H), (12, 13, 13))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 180, H), fill=(17, 18, 18))
    for i in range(14):
        d.rectangle((24, 40 + i * 30, 24 + rng.randrange(60, 130), 50 + i * 30), fill=(48, 50, 49))
    f = _font(17, False)
    cols = [(200, 255, 0)] + [(150, 152, 148)] * 3 + [(230, 230, 225)] * 2 + [(110, 140, 110)] * 3
    for ln in range(1, 26):
        y = 20 + ln * 21
        d.text((200, y), f"{ln:>3}", font=f, fill=(70, 72, 70))
        x = 250 + rng.choice((0, 0, 28, 56))
        for _ in range(rng.randrange(1, 5)):
            w = rng.randrange(30, 150)
            d.rectangle((x, y + 5, x + w, y + 13), fill=rng.choice(cols))
            x += w + 12
            if x > W - 60:
                break
    im.save(OUT / "screen_code.jpg", quality=88)


# --------------------------------------------------------------------------
# Road: 16 m of two-lane asphalt per tile (u along the road)
# --------------------------------------------------------------------------
def road():
    S = 1024
    arr = np.full((S, S, 3), 24, np.float32) + noise(S, S, 5)
    blot = Image.fromarray(np.clip(nrng.normal(0, 30, (64, 64)), -60, 60).astype(np.int8).astype(np.uint8))
    blot = np.asarray(blot.resize((S, S), Image.BICUBIC).filter(ImageFilter.GaussianBlur(20)), np.float32)
    arr += ((blot - blot.mean()) * 0.08)[:, :, None]
    paint = np.array((150, 148, 140), np.float32)
    v = lambda m: int(m / 16 * S)  # metres across (the tile is 16 m by 16 m)
    arr[v(1.0) : v(1.12), :] = paint  # edge lines
    arr[S - v(1.12) : S - v(1.0), :] = paint
    for u0 in range(0, S, v(8)):  # centre dashes: 3 m paint, 5 m gap
        arr[S // 2 - v(0.06) : S // 2 + v(0.06), u0 : u0 + v(3)] = paint
    save(arr, "road.jpg", blur=0.8)


facade()
skyline()
road()
moon_surface()
concrete()
posters()
code_screen()
