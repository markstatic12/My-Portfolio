# Generates labelled placeholder media for the laptop's project showcase.
#   python frontend/scripts/make_placeholders.py
# Writes frontend/public/images/placeholders/<project>/*.webp. Every image is
# marked "Placeholder" so it is never mistaken for a real screenshot; replace
# the files (same names) or edit data/projectMedia.js when real media exists.
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parents[1] / "public" / "images" / "placeholders"
FONT = "C:/Windows/Fonts/arialbd.ttf"
MONO = "C:/Windows/Fonts/consola.ttf"
W, H = 720, 576

PROJECTS = {
    "dasigconnect": {
        "title": "DASIGConnect",
        "colors": [(18, 42, 110), (36, 118, 196), (120, 200, 235)],
        "tiles": [
            ("submission-form", "desktop", "Submission form"),
            ("readiness-check", "detail", "Readiness check"),
            ("publish-queue", "desktop", "Publish queue"),
            ("facebook-preview", "mobile", "Facebook preview"),
            ("partner-heis", "photo", "Partner HEIs"),
            ("demo-clip", "video", "Demo clip"),
            ("admin-dashboard", "desktop", "Admin dashboard"),
            ("mobile-review", "mobile", "Mobile review"),
        ],
    },
    "peertayo": {
        "title": "PeerTayo",
        "colors": [(110, 34, 20), (214, 98, 44), (246, 184, 92)],
        "tiles": [
            ("evaluation-form", "desktop", "Evaluation form"),
            ("rubric-builder", "detail", "Rubric builder"),
            ("team-results", "desktop", "Team results"),
            ("mobile-evaluation", "mobile", "Mobile evaluation"),
            ("classroom-session", "photo", "Classroom session"),
            ("walkthrough", "video", "Walkthrough"),
            ("feedback-summary", "detail", "Feedback summary"),
            ("group-setup", "mobile", "Group setup"),
        ],
    },
    "xor": {
        "title": "XOR",
        "colors": [(10, 70, 52), (28, 150, 110), (160, 226, 170)],
        "tiles": [
            ("smart-import", "desktop", "Smart Import"),
            ("flashcards", "mobile", "Flashcards"),
            ("quiz-mode", "desktop", "Quiz mode"),
            ("streak-calendar", "detail", "Streak calendar"),
            ("study-group", "photo", "Study group"),
            ("demo-clip", "video", "Demo clip"),
            ("pdf-to-quiz", "detail", "PDF to quiz"),
            ("badges", "mobile", "Badges"),
        ],
    },
}


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(w, h, colors, angle, rng):
    img = Image.new("RGB", (w, h))
    px = img.load()
    ca, cb = math.cos(angle), math.sin(angle)
    for y in range(h):
        for x in range(w):
            t = ((x / w - 0.5) * ca + (y / h - 0.5) * cb) + 0.5
            t = min(1, max(0, t))
            px[x, y] = lerp(colors[0], colors[1], t * 2) if t < 0.5 else lerp(colors[1], colors[2], (t - 0.5) * 2)
    # Soft light blobs, like the colour fields in a photograph.
    glow = Image.new("RGB", (w, h), (0, 0, 0))
    d = ImageDraw.Draw(glow)
    for _ in range(3):
        r = rng.randint(w // 6, w // 3)
        cx, cy = rng.randint(0, w), rng.randint(0, h)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=lerp(colors[2], (255, 255, 255), 0.3))
    glow = glow.filter(ImageFilter.GaussianBlur(w // 8))
    return Image.blend(img, Image.composite(glow, img, glow.convert("L")), 0.35)


def ui_blocks(d, x0, y0, x1, y1, ink, rng, dense=True):
    """Generic interface blocks: header bar, headline lines, cards."""
    w = x1 - x0
    d.rounded_rectangle((x0, y0, x1, y0 + 26), 8, fill=ink + (40,))
    d.rounded_rectangle((x0, y0 + 46, x0 + w * 0.62, y0 + 70), 6, fill=ink + (150,))
    d.rounded_rectangle((x0, y0 + 80, x0 + w * 0.44, y0 + 98), 6, fill=ink + (90,))
    cols = 3 if dense else 2
    gap = 12
    cw = (w - gap * (cols - 1)) / cols
    top = y0 + 122
    for row in range(2):
        for c in range(cols):
            cx = x0 + c * (cw + gap)
            cy = top + row * 104
            if cy + 90 > y1:
                continue
            d.rounded_rectangle((cx, cy, cx + cw, cy + 90), 10, fill=ink + (36 + rng.randint(0, 30),))
            d.rounded_rectangle((cx + 12, cy + 14, cx + cw * 0.6, cy + 26), 4, fill=ink + (120,))
            d.rounded_rectangle((cx + 12, cy + 36, cx + cw * 0.8, cy + 46), 4, fill=ink + (70,))


def label(img, text, title):
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    f = ImageFont.truetype(MONO, 17)
    ft = ImageFont.truetype(FONT, 26)
    tag = "PLACEHOLDER"
    tw = d.textlength(tag, font=f)
    d.rounded_rectangle((24, img.height - 92, 24 + tw + 24, img.height - 62), 15, fill=(10, 10, 10, 190))
    d.text((36, img.height - 87), tag, font=f, fill=(200, 255, 0))
    d.text((26, img.height - 52), title, font=ft, fill=(255, 255, 255, 235))
    if text:
        d.text((26 + d.textlength(title, font=ft) + 12, img.height - 46), text, font=f, fill=(255, 255, 255, 160))
    return Image.alpha_composite(img, ov)


def tile(kind, colors, title, rng):
    img = gradient(W, H, colors, rng.uniform(0.3, 1.2), rng).convert("RGBA")
    if kind == "photo":
        img = img.filter(ImageFilter.GaussianBlur(3))
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    white = (255, 255, 255)
    if kind == "desktop":
        x0, y0, x1, y1 = 70, 70, W - 40, H - 120
        d.rounded_rectangle((x0, y0, x1, y1 + 60), 16, fill=(12, 12, 14, 215))
        d.rectangle((x0, y0 + 34, x1, y0 + 35), fill=white + (30,))
        for i in range(3):
            d.ellipse((x0 + 16 + i * 18, y0 + 12, x0 + 26 + i * 18, y0 + 22), fill=white + (90,))
        ui_blocks(d, x0 + 24, y0 + 52, x1 - 24, y1 + 40, white, rng)
        sub = "screen"
    elif kind == "mobile":
        pw, ph = 230, 430
        x0, y0 = (W - pw) // 2, 50
        d.rounded_rectangle((x0, y0, x0 + pw, y0 + ph), 34, fill=(12, 12, 14, 225))
        d.rounded_rectangle((x0 + pw // 2 - 34, y0 + 12, x0 + pw // 2 + 34, y0 + 26), 7, fill=white + (40,))
        ui_blocks(d, x0 + 20, y0 + 48, x0 + pw - 20, y0 + ph - 20, white, rng, dense=False)
        sub = "mobile"
    elif kind == "video":
        d.rectangle((0, 0, W, H), fill=(0, 0, 0, 110))
        cx, cy, r = W // 2, H // 2 - 40, 58
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=white + (230,))
        d.polygon([(cx - 16, cy - 24), (cx - 16, cy + 24), (cx + 26, cy)], fill=(12, 12, 14, 255))
        f = ImageFont.truetype(MONO, 18)
        d.rounded_rectangle((W - 104, 28, W - 28, 58), 15, fill=(10, 10, 10, 190))
        d.text((W - 92, 33), "0:" + str(rng.randint(10, 45)), font=f, fill=white)
        sub = "video"
    elif kind == "detail":
        x0, y0 = 90, 90
        d.rounded_rectangle((x0, y0, W - 90, H - 140), 22, fill=(12, 12, 14, 205))
        for i in range(4):
            yy = y0 + 34 + i * 72
            d.rounded_rectangle((x0 + 30, yy, x0 + 300, yy + 18), 6, fill=white + (130,))
            d.rounded_rectangle((W - 210, yy - 6, W - 126, yy + 26), 16, fill=white + (50 if i % 2 else 200,))
        sub = "detail"
    else:  # photo
        for i in range(3):
            cx = 180 + i * 180 + rng.randint(-20, 20)
            d.ellipse((cx - 55, 150, cx + 55, 260), fill=(15, 15, 18, 200))
            d.rounded_rectangle((cx - 90, 270, cx + 90, 520), 80, fill=(15, 15, 18, 200))
        sub = "photo"
    img = Image.alpha_composite(img, ov)
    return label(img, sub, title).convert("RGB")


def poster(colors, title, rng):
    img = gradient(1600, 900, colors, 0.6, rng).convert("RGBA")
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.rectangle((0, 0, 1600, 900), fill=(0, 0, 0, 120))
    # The page draws its own play button in the centre; keep it clear.
    f = ImageFont.truetype(MONO, 26)
    ft = ImageFont.truetype(FONT, 44)
    t = f"{title} video pitch"
    d.text((800 - d.textlength(t, font=ft) / 2, 640), t, font=ft, fill=(255, 255, 255, 240))
    tag = "PLACEHOLDER"
    d.text((800 - d.textlength(tag, font=f) / 2, 704), tag, font=f, fill=(200, 255, 0))
    return Image.alpha_composite(img, ov).convert("RGB")


def certificate(colors, n):
    img = gradient(W, H, colors, 0.9, random.Random(f"cert{n}")).convert("RGBA")
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.rounded_rectangle((60, 60, W - 60, H - 120), 18, fill=(12, 12, 14, 215))
    d.rounded_rectangle((78, 78, W - 78, H - 138), 12, outline=(255, 255, 255, 60), width=2)
    ft = ImageFont.truetype("C:/Windows/Fonts/georgiai.ttf", 46)
    t = "Certificate"
    d.text((W / 2 - d.textlength(t, font=ft) / 2, 150), t, font=ft, fill=(255, 255, 255, 235))
    for i, wdt in enumerate((300, 220, 260)):
        d.rounded_rectangle((W / 2 - wdt / 2, 250 + i * 36, W / 2 + wdt / 2, 264 + i * 36), 6, fill=(255, 255, 255, 70))
    cx, cy = W / 2, 400
    d.ellipse((cx - 30, cy - 30, cx + 30, cy + 30), outline=(255, 255, 255, 140), width=3)
    return label(Image.alpha_composite(img, ov), "certificate", f"Certificate {n}").convert("RGB")


def main():
    for pid, spec in PROJECTS.items():
        rng = random.Random(pid)
        folder = OUT / pid
        folder.mkdir(parents=True, exist_ok=True)
        for name, kind, title in spec["tiles"]:
            tile(kind, spec["colors"], title, rng).save(folder / f"{name}.webp", quality=78)
        poster(spec["colors"], spec["title"], rng).save(
            folder / "pitch-poster.webp", quality=80
        )
        print("wrote", folder)
    folder = OUT / "certificates"
    folder.mkdir(parents=True, exist_ok=True)
    palettes = [(40, 30, 80), (90, 70, 170), (190, 170, 240)], [(60, 40, 10), (170, 120, 30), (240, 210, 130)], [(20, 50, 60), (40, 130, 150), (150, 220, 225)]
    for n, colors in enumerate(palettes, 1):
        certificate(list(colors), n).save(folder / f"certificate-{n}.webp", quality=78)
    print("wrote", folder)


if __name__ == "__main__":
    main()
