# Models the site's one object, a mechanical keyboard, and the letters of the
# name that stand behind it.
#
#   blender.exe -b -P blender/keyboard.py -- <wide.ttf> <out.glb>
#
# wide.ttf is a static cut of Archivo (width 125, weight 620). One unit is one
# key. Y is up in the exported file; every key stands on y = 0 and its legend
# face carries UVs from 0 to 1. Vertex colours: none, the site lights it live.
import math
import sys

import bmesh
import bpy
from mathutils import Vector

font_path, out = sys.argv[sys.argv.index("--") + 1 :][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)

GAP = 0.055
HEIGHT = 0.62
WIDTHS = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.75, 6.25]


def ring(w, d, r, z, n):
    """A rounded rectangle, n points to a corner."""
    pts = []
    for cx, cy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n):
            a = math.radians(a0 + 90 * i / (n - 1))
            pts.append((cx * (w / 2 - r) + math.cos(a) * r, cy * (d / 2 - r) + math.sin(a) * r, z))
    return pts


def keycap(width):
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    w, d, n = width - GAP, 1 - GAP, 6
    # From the skirt up: straight foot, a gentle lean in, then the round lip.
    top = (w - 0.2, d - 0.22)
    levels = [(w - 0.02, d - 0.02, 0.07, 0), (w, d, 0.075, 0.03)]
    for i in range(1, 6):
        t = i / 5
        k = t**1.25
        levels.append((w + (top[0] + 0.05 - w) * k, d + (top[1] + 0.05 - d) * k, 0.075 + 0.05 * t, 0.03 + (HEIGHT - 0.075) * t))
    for i in range(1, 5):
        a = math.pi / 2 * i / 4
        levels.append((top[0] + 0.05 - 0.07 * (1 - math.cos(a)), top[1] + 0.05 - 0.07 * (1 - math.cos(a)), 0.125 - 0.02 * i / 4, HEIGHT - 0.045 + 0.045 * math.sin(a)))
    # The dished top, in rings closing to the middle.
    face_w, face_d = levels[-1][0], levels[-1][1]
    dish = 0.05
    for s in (0.94, 0.85, 0.72, 0.55, 0.36, 0.16):
        levels.append((face_w - face_d * (1 - s), face_d * s, 0.105 * s, None, s))
    rings = []
    for lv in levels:
        z = lv[3]
        if z is None:
            z = HEIGHT - dish * (1 - lv[4] ** 2) ** 1.0
        rings.append([bm.verts.new(p) for p in ring(lv[0], lv[1], lv[2], z, n)])
    for a, b in zip(rings, rings[1:]):
        m = len(a)
        for i in range(m):
            bm.faces.new((a[i], a[(i + 1) % m], b[(i + 1) % m], b[i]))
    bm.faces.new(rings[-1])
    for f in bm.faces:
        f.smooth = True
        for loop in f.loops:
            x, y, _ = loop.vert.co
            loop[uv].uv = (x / face_w + 0.5, y / face_d + 0.5)
    me = bpy.data.meshes.new(f"key_{width}")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(f"key_{str(width).replace('.', '_')}", me)
    bpy.context.scene.collection.objects.link(ob)


for width in WIDTHS:
    keycap(width)


def slab(name, w, d, h, bevel):
    """A block with soft edges: the wall's pieces and the keyboard's frame."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=3, profile=0.6, affect="EDGES")
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        f.smooth = True
        for loop in f.loops:
            x, y, _ = loop.vert.co
            loop[uv].uv = (x / w + 0.5, y / d + 0.5)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, me))


slab("piece", 1, 1, 0.34, 0.035)

# The name. Each letter is its own object so it can rise on its own.
font = bpy.data.fonts.load(font_path)


def advance(text):
    cu = bpy.data.curves.new("m", "FONT")
    cu.body, cu.font = text, font
    ob = bpy.data.objects.new("m", cu)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    lo, hi = ob.bound_box[0][0], ob.bound_box[6][0]
    bpy.data.objects.remove(ob)
    return lo, hi


n = 0
for word in ("Mark", "Anton"):
    for i, ch in enumerate(word):
        right = advance(word[: i + 1])[1]
        own = advance(ch)
        cu = bpy.data.curves.new("letter", "FONT")
        cu.body, cu.font = ch, font
        cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = 0.075, 0.009, 1, 5
        ob = bpy.data.objects.new("tmp", cu)
        bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(ob)
        # Stand it up, its own middle at x = 0, and remember where it belongs.
        mid = (own[0] + own[1]) / 2
        for v in me.vertices:
            v.co = Vector((v.co.x - mid, -v.co.z, v.co.y))
        letter = bpy.data.objects.new(f"letter_{n}", me)
        letter.location = (right - (own[1] - own[0]) / 2, 0, 0)
        bpy.context.scene.collection.objects.link(letter)
        print("LETTER", n, ch, round(letter.location.x, 3), "width", round(own[1] - own[0], 3), "h", round(max(v.co.z for v in me.vertices), 3))
        n += 1
    print("WORD", word, [round(x, 3) for x in advance(word)])

for m in bpy.data.materials:
    bpy.data.materials.remove(m)
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_materials="NONE", export_apply=True, export_animations=False)
print("TRIS", {o.name: len(o.data.loop_triangles) or len(o.data.polygons) for o in bpy.context.scene.objects})
