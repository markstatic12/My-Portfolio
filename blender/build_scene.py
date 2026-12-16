# Builds the portfolio journey scene: a night apartment tower, one lit
# window, the room behind it, a faceless stylized character at a laptop, and
# the one-shot camera that flies from the street, through the window, into
# the laptop screen and back out while the character turns to the viewer.
#
# Run (from the repo root):
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup \
#       -P blender/build_scene.py -- --out blender/portfolio_journey.blend
#
# Style: polished "designer toy" look. Every hard object gets a bevel and
# hardened normals, soft objects are smooth spheres and capsules, one warm
# interior light, one cool night key, one lime accent (the laptop glow).

import json
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

random.seed(7)

# --------------------------------------------------------------------------
# Scene constants (metres)
# --------------------------------------------------------------------------
FLOORS = 14
FLOOR_H = 3.3
COLS = 7
COL_W = 4.2
DEPTH = 18.0
INSET = 0.6  # glass sits this far behind the slab edge

HERO_FLOOR = 5
HERO_COL = 5  # second from the right: the tower's corner and the sky sit beside it
CX = (HERO_COL + 0.5) * COL_W  # hero window centre x
ZF = HERO_FLOOR * FLOOR_H + 0.15  # hero room floor height

ROOM_W = 7.6
ROOM_D = 6.0
ROOM_H = FLOOR_H - 0.3

FPS = 24
FRAME_END = 720

# The workstation (desk, laptop, chair, character) is modelled facing the
# back wall, then the whole group is turned 180 degrees about a vertical axis
# so the character sits facing the window (and the street camera).
# Model space -> world space: x' = 2 * BOY_X - x, y' = WS_MIRROR_Y - y.
BOY_X = CX + 0.15
BOY_Y_MODEL = INSET + 4.95
DESK_Y = INSET + 5.35  # desk edge nearest the character (model space)
DESK_H = 0.75
WS_MIRROR_Y = 9.8
BOY_Y = WS_MIRROR_Y - BOY_Y_MODEL  # world space: about 4.25, facing -Y
WS_PREFIXES = ("Desk", "Laptop", "Monitor", "Notebook", "TaskLight", "Pendant", "Swivel")


def ws_point(v):
    """Model-space workstation point -> world space after the turn."""
    return Vector((2 * BOY_X - v[0], WS_MIRROR_Y - v[1], v[2]))


def turn_workstation():
    pivot = bpy.data.objects.new("Workstation", None)
    bpy.data.collections["Room"].objects.link(pivot)
    for o in list(bpy.data.objects):
        if o.parent is None and o is not pivot and o.name.startswith(WS_PREFIXES):
            o.parent = pivot  # pivot is identity here, so nothing moves yet
    pivot.location = (2 * BOY_X, WS_MIRROR_Y, 0)
    pivot.rotation_euler = (0, 0, math.pi)


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


MATS = {}


def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0, coat=0.0, alpha=1.0, transmission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if coat:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.15
    if emit:
        bsdf.inputs["Emission Color"].default_value = (*emit, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    if transmission:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(m, "surface_render_method"):
            m.surface_render_method = "BLENDED"
    MATS[name] = m
    return m


TEX = Path(__file__).resolve().parent / "textures"


def tex_mat(name, base, emit=None, strength=1.0, rough=0.4, metal=0.0, color=(1, 1, 1)):
    """Principled material driven by image textures (exports to glTF maps)."""
    m = mat(name, color, rough=rough, metal=metal)
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if base:
        img = nt.nodes.new("ShaderNodeTexImage")
        img.image = bpy.data.images.load(str(TEX / base))
        nt.links.new(img.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = (0, 0, 0, 1)
    if emit:
        em = nt.nodes.new("ShaderNodeTexImage")
        em.image = bpy.data.images.load(str(TEX / emit))
        nt.links.new(em.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = strength
    return m


def _tint(m, color):
    """Multiply a material's base texture by a colour (keeps the texture's grain)."""
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    link_in = bsdf.inputs["Base Color"].links
    if not link_in:
        return
    img = link_in[0].from_node
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    mix.inputs[7].default_value = (*color, 1.0)
    nt.links.new(img.outputs["Color"], mix.inputs[6])
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])


def world_uv(obj, tile_u, tile_v, offset=(0.0, 0.0)):
    """Box-project UVs in metres so a texture keeps its real-world scale."""
    me = obj.data
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        n = poly.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            if ax == 0:
                u, v = co.y * (1 if n.x > 0 else -1), co.z
            elif ax == 1:
                u, v = co.x * (-1 if n.y > 0 else 1), co.z
            else:
                u, v = co.x, co.y
            uv.data[li].uv = (u / tile_u + offset[0], v / tile_v + offset[1])


def link(obj, col, parent=None):
    col.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def finish_mesh(obj, bevel=0.0, segments=3, smooth=True, harden=True):
    me = obj.data
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.harden_normals = harden
    return obj


def box(name, size, loc, material, col, bevel=0.02, segments=3, parent=None, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    obj.rotation_euler = rot
    me.materials.append(material)
    link(obj, col, parent)
    return finish_mesh(obj, bevel=bevel, segments=segments)


def sphere(name, radius, loc, material, col, scale=(1, 1, 1), parent=None, segs=48):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=segs // 2, radius=radius)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    obj.scale = scale
    me.materials.append(material)
    link(obj, col, parent)
    return finish_mesh(obj)


def cylinder(name, radius, depth, loc, material, col, parent=None, segs=48, bevel=0.01, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=radius, radius2=radius, depth=depth)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    obj.rotation_euler = rot
    me.materials.append(material)
    link(obj, col, parent)
    return finish_mesh(obj, bevel=bevel)


def plane_xz(name, w, h, loc, material, col, parent=None):
    """Upright quad facing -Y with 0..1 UVs (for the laptop screen image)."""
    me = bpy.data.meshes.new(name)
    verts = [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)]
    me.from_pydata(verts, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for i, co in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = co
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    me.materials.append(material)
    link(obj, col, parent)
    return obj


def capsule(name, p1, p2, radius, material, col, parent=None):
    """Pill between two points (in the parent's space)."""
    p1 = Vector(p1)
    p2 = Vector(p2)
    d = p2 - p1
    length = d.length
    obj = box(
        name,
        (radius * 2, radius * 2, length + radius * 2),
        (p1 + p2) / 2,
        material,
        col,
        bevel=radius * 0.98,
        segments=8,
        parent=parent,
    )
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    obj.modifiers["Bevel"].harden_normals = False
    return obj


def empty(name, loc, col, parent=None, display="PLAIN_AXES", size=0.2):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = display
    e.empty_display_size = size
    e.location = loc
    link(e, col, parent)
    return e


def key(obj, frame, **props):
    for prop, value in props.items():
        setattr(obj, prop, value)
        obj.keyframe_insert(data_path=prop, frame=frame)


def ease_all(obj, interpolation="BEZIER", easing="AUTO"):
    ad = obj.animation_data
    if not ad or not ad.action:
        return
    fcurves = getattr(ad.action, "fcurves", None)
    if fcurves is None:
        # Layered actions (Blender 4.4+): walk the channelbags.
        fcurves = []
        for layer in ad.action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    fcurves.extend(bag.fcurves)
    for fc in fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = interpolation
            kp.easing = easing
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


# --------------------------------------------------------------------------
# Materials (one palette for the whole film)
# --------------------------------------------------------------------------
def build_materials():
    mat("Concrete", (0.11, 0.105, 0.1), rough=0.85)
    mat("Slab", (0.085, 0.085, 0.09), rough=0.35, metal=0.6)  # anodised spandrel band
    mat("Fin", (0.09, 0.07, 0.05), rough=0.3, metal=1.0)  # dark bronze fins
    mat("GlassDark", (0.014, 0.03, 0.02), rough=0.06, metal=0.5, coat=1.0)  # green-black glass
    mat("HeroGlass", (0.6, 0.66, 0.7), rough=0.04, coat=1.0, alpha=0.12)
    mat("GlassLit", (0.02, 0.02, 0.02), rough=0.15, emit=(1.0, 0.5, 0.2), strength=0.7)
    mat("GlassDim", (0.02, 0.02, 0.02), rough=0.15, emit=(0.7, 0.95, 0.65), strength=0.25)
    mat("Ground", (0.025, 0.026, 0.03), rough=0.32)  # wet asphalt
    mat("Sidewalk", (0.07, 0.07, 0.07), rough=0.8)
    mat("Neighbour", (0.035, 0.037, 0.045), rough=0.8)
    mat("Leaf", (0.05, 0.08, 0.045), rough=0.7)
    mat("LED", (0.6, 1.0, 0.2), rough=0.4, emit=(0.6, 1.0, 0.18), strength=2.0)  # lime crown line
    mat("Hedge", (0.025, 0.04, 0.025), rough=0.95)
    mat("Planter", (0.06, 0.06, 0.062), rough=0.6)
    mat("LampHead", (0.9, 0.85, 0.75), rough=0.3, emit=(1.0, 0.8, 0.58), strength=10.0)
    tex_mat("Facade", "facade_base.jpg", "facade_emit.jpg", strength=1.1, rough=0.22, metal=0.3)
    tex_mat("Road", "road.jpg", rough=0.35)
    # Room
    mat("Wall", (0.5, 0.46, 0.41), rough=0.92)  # warm greige
    mat("WallAccent", (0.075, 0.072, 0.07), rough=0.85)  # charcoal feature wall
    mat("Ceiling", (0.7, 0.68, 0.64), rough=0.95)
    mat("Wood", (0.13, 0.075, 0.045), rough=0.4, coat=0.25)  # walnut
    mat("WoodLight", (0.3, 0.22, 0.15), rough=0.55)  # oak floor
    mat("Rug", (0.09, 0.09, 0.085), rough=1.0)
    mat("Fabric", (0.02, 0.02, 0.021), rough=1.0)  # black boucle
    mat("Linen", (0.78, 0.76, 0.72), rough=1.0)
    mat("Curtain", (0.06, 0.062, 0.06), rough=1.0)  # graphite linen
    mat("MetalBlack", (0.02, 0.02, 0.022), rough=0.3, metal=0.9)
    mat("Plastic", (0.8, 0.78, 0.74), rough=0.6)  # matte ceramic
    mat("Pot", (0.75, 0.68, 0.6), rough=0.6)
    mat("Book1", (0.12, 0.15, 0.13), rough=0.7)
    mat("Book2", (0.55, 0.5, 0.42), rough=0.7)
    mat("Book3", (0.06, 0.06, 0.065), rough=0.7)
    mat("Lime", (0.78, 1.0, 0.0), rough=0.4, emit=(0.78, 1.0, 0.0), strength=1.5)
    mat("Laptop", (0.06, 0.062, 0.065), rough=0.32, metal=0.9)  # space grey
    screen = mat("Screen", (0.0, 0.0, 0.0), rough=0.25)
    tex_path = Path(__file__).resolve().parent / "textures" / "screen_site.jpg"  # the first view inside the laptop (Skills)
    if tex_path.exists():
        nt = screen.node_tree
        img = nt.nodes.new("ShaderNodeTexImage")
        img.image = bpy.data.images.load(str(tex_path))
        bsdf = nt.nodes.get("Principled BSDF")
        nt.links.new(img.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 1.0
    mat("Warm", (1.0, 0.9, 0.75), rough=0.5, emit=(1.0, 0.75, 0.45), strength=12.0)
    # Studio (dark, monochrome, one lime accent)
    tex_mat("ConcreteWall", "concrete.jpg", rough=0.85, color=(0.22, 0.23, 0.22))
    tex_mat("ConcreteFloor", "concrete.jpg", rough=0.32, color=(0.07, 0.075, 0.07))
    for m in ("ConcreteWall", "ConcreteFloor"):
        _tint(MATS[m], {"ConcreteWall": (0.22, 0.23, 0.22), "ConcreteFloor": (0.08, 0.085, 0.08)}[m])
    mat("Slat", (0.022, 0.02, 0.018), rough=0.55)  # black-stained oak
    mat("Felt", (0.012, 0.012, 0.012), rough=1.0)
    mat("Steel", (0.03, 0.03, 0.03), rough=0.35, metal=1.0)
    mat("DeskBlack", (0.018, 0.018, 0.018), rough=0.45, coat=0.3)
    mat("Charcoal", (0.03, 0.031, 0.03), rough=1.0)
    mat("Ash", (0.14, 0.145, 0.14), rough=1.0)
    mat("Ceramic", (0.02, 0.02, 0.02), rough=0.25, coat=0.6)
    mat("Branch", (0.06, 0.05, 0.04), rough=0.9)
    mat("Cove", (0.9, 1.0, 0.92), rough=0.5, emit=(0.86, 1.0, 0.9), strength=2.5)
    mat("LimeLED", (0.6, 1.0, 0.15), rough=0.5, emit=(0.6, 1.0, 0.12), strength=1.4)  # low enough to keep its hue on the web
    mat("SnakeLeaf", (0.03, 0.1, 0.035), rough=0.4, coat=0.3)
    mat("Moss", (0.02, 0.05, 0.026), rough=1.0)  # deep green felt
    mat("Olive", (0.04, 0.055, 0.02), rough=1.0)
    for name in ("poster_type", "poster_dots", "poster_lines"):
        tex_mat(name, f"{name}.jpg", rough=0.7)
    tex_mat("CodeScreen", None, "screen_code.jpg", strength=1.0, rough=0.3)
    tex_mat("MoonSurface", None, "moon.jpg", strength=1.6, rough=1.0)
    # Character: a designer-toy figure. Warm satin skin so the laptop light
    # reads on his face, matte black hair, black clothes.
    mat("Skin", (0.25, 0.145, 0.095), rough=0.5, coat=0.1)
    hair = mat("Hair", (0.005, 0.005, 0.005), rough=0.7)
    # Low specular: matte black hair, no grey sheen under the pendant.
    hair.node_tree.nodes.get("Principled BSDF").inputs["Specular IOR Level"].default_value = 0.12
    mat("Hoodie", (0.016, 0.016, 0.016), rough=0.5, coat=0.4)
    mat("Pants", (0.014, 0.014, 0.014), rough=0.55, coat=0.3)
    mat("Shoe", (0.02, 0.02, 0.02), rough=0.2, coat=0.8)
    mat("Sole", (0.06, 0.06, 0.06), rough=0.7)


# --------------------------------------------------------------------------
# Exterior: tower, street, neighbours
# --------------------------------------------------------------------------
def build_exterior():
    col = collection("Exterior")
    width = COLS * COL_W
    height = FLOORS * FLOOR_H

    # Core with the hero room carved out of it.
    core = box("Core", (width - 0.2, DEPTH, height), (width / 2, INSET + DEPTH / 2, height / 2), MATS["Concrete"], col, bevel=0.05)
    # Cutter runs from just outside the facade to the back of the room.
    cutter = box(
        "RoomCutter",
        (ROOM_W, ROOM_D + 1.0, ROOM_H),
        (CX, INSET + ROOM_D / 2 - 0.5, ZF + ROOM_H / 2),
        MATS["Concrete"],
        col,
        bevel=0,
    )
    cutter.hide_render = True
    cutter.display_type = "WIRE"
    boolean = core.modifiers.new("Room", "BOOLEAN")
    boolean.operation = "DIFFERENCE"
    boolean.object = cutter
    boolean.solver = "EXACT"
    core.modifiers.move(core.modifiers.find("Room"), 0)

    # Floor slabs: one object, arrayed upward.
    slab = box("Slabs", (width + 0.6, 1.2, 0.3), (width / 2, INSET - 0.3, 0.0), MATS["Slab"], col, bevel=0.03)
    arr = slab.modifiers.new("Floors", "ARRAY")
    arr.use_relative_offset = False
    arr.use_constant_offset = True
    arr.constant_offset_displace = (0, 0, FLOOR_H)
    arr.count = FLOORS + 1
    slab.modifiers.move(slab.modifiers.find("Floors"), 0)

    # Vertical fins between the windows.
    fin = box("Fins", (0.22, 0.9, height), (0.0, INSET - 0.2, height / 2), MATS["Fin"], col, bevel=0.02)
    arr = fin.modifiers.new("Cols", "ARRAY")
    arr.use_relative_offset = False
    arr.use_constant_offset = True
    arr.constant_offset_displace = (COL_W, 0, 0)
    arr.count = COLS + 1
    fin.modifiers.move(fin.modifiers.find("Cols"), 0)

    # Glass: one mesh, one face per window, the hero window left open.
    me = bpy.data.meshes.new("Glass")
    bm = bmesh.new()
    for m in ("GlassDark", "GlassLit", "GlassDim"):
        me.materials.append(MATS[m])
    for f in range(FLOORS):
        for c in range(COLS):
            if f == HERO_FLOOR and c == HERO_COL:
                continue
            x0, x1 = c * COL_W + 0.11, (c + 1) * COL_W - 0.11
            z0, z1 = f * FLOOR_H + 0.15, (f + 1) * FLOOR_H - 0.15
            vs = [bm.verts.new((x, INSET - 0.06, z)) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]
            face = bm.faces.new(vs)
            # Only the hero window is lit; the lobby glows faintly.
            face.material_index = 2 if f < 1 else 0
    bm.to_mesh(me)
    bm.free()
    link(bpy.data.objects.new("Glass", me), col)

    # Window bars: one mullion and one transom per window, arrayed in 2D.
    bar_v = box("MullionV", (0.05, 0.05, FLOOR_H - 0.3), (COL_W / 2, INSET - 0.09, FLOOR_H / 2), MATS["Fin"], col, bevel=0.01)
    bar_h = box("TransomH", (COL_W - 0.22, 0.05, 0.05), (COL_W / 2, INSET - 0.09, 2.35), MATS["Fin"], col, bevel=0.01)
    for bar in (bar_v, bar_h):
        for axis, count, step in (("x", COLS, COL_W), ("z", FLOORS, FLOOR_H)):
            arr = bar.modifiers.new(f"Array{axis}", "ARRAY")
            arr.use_relative_offset = False
            arr.use_constant_offset = True
            arr.constant_offset_displace = (step, 0, 0) if axis == "x" else (0, 0, step)
            arr.count = count
            bar.modifiers.move(bar.modifiers.find(f"Array{axis}"), 0 if axis == "x" else 1)
    # The hero window stays clear: hide its bars with a mask cube.
    for bar in (bar_v, bar_h):
        mask = bar.modifiers.new("HeroClear", "BOOLEAN")
        mask.operation = "DIFFERENCE"
        mask.solver = "EXACT"
        mask.object = cutter
        bar.modifiers.move(bar.modifiers.find("HeroClear"), 2)

    # Roof crown
    box("Crown", (width + 0.8, DEPTH + 1.4, 0.6), (width / 2, INSET + DEPTH / 2 - 0.3, height + 0.3), MATS["Slab"], col, bevel=0.04)

    # Architectural lighting: a warm LED line under the crown and uplights
    # washing the facade from the pavement.
    box("CrownLED", (width + 0.6, 0.06, 0.08), (width / 2, INSET - 0.72, height - 0.05), MATS["LED"], col, bevel=0)
    # Three uplights (not five): every light costs shader time on the web.
    for i in range(3):
        x = width * (i + 0.5) / 3
        spot = bpy.data.lights.new(f"Uplight{i}", "SPOT")
        spot.energy = 15000
        spot.color = (0.72, 1.0, 0.55)
        spot.spot_size = math.radians(26)
        spot.spot_blend = 0.8
        spot.shadow_soft_size = 0.2
        so = bpy.data.objects.new(f"Uplight{i}", spot)
        so.location = (x, INSET - 1.6, 0.25)
        so.rotation_euler = (math.radians(174), 0, 0)  # pointing up, grazing the glass
        link(so, col)

    # Street
    ground = box("Ground", (240, 240, 0.2), (width / 2, 40, -0.1), MATS["Ground"], col, bevel=0)
    ground.modifiers.clear()
    box("Sidewalk", (width + 24, 10, 0.18), (width / 2, -5.2, 0.09), MATS["Sidewalk"], col, bevel=0.03)

    # Road and the far kerb
    road = box("Road", (330, 14, 0.04), (width / 2, -17.2, 0.0), MATS["Road"], col, bevel=0)
    world_uv(road, 16, 16, (0, 0.06))
    box("FarSidewalk", (330, 5, 0.18), (width / 2, -26.7, 0.09), MATS["Sidewalk"], col, bevel=0.03)

    # The city around the tower: textured blocks, a near ring and a far ring.
    def block(name, x, y, w, d, h):
        b = box(name, (w, d, h), (x, y, h / 2), MATS["Facade"], col, bevel=0)
        world_uv(b, 24.0, 26.4, (rng.randrange(8) / 8, rng.randrange(8) / 8))
        box(name + "Roof", (w + 0.4, d + 0.4, 0.5), (x, y, h + 0.25), MATS["Slab"], col, bevel=0)
        return b

    rng = random.Random(11)
    near = ((-30, 34, 16, 18, 30), (width + 24, 30, 18, 18, 24), (-60, 44, 20, 20, 54), (width + 52, 40, 22, 20, 28))
    for i, (x, y, w, d, h) in enumerate(near):
        block(f"Neighbour{i}", x, y, w, d, h)
    k = 0
    for ring_y, count, hmin, hmax in ((70, 14, 18, 50), (140, 18, 26, 70)):
        for j in range(count):
            x = -150 + j * (330 / count) + rng.uniform(-6, 6)
            w, d = rng.uniform(16, 30), rng.uniform(16, 26)
            block(f"City{k}", x, ring_y + rng.uniform(-14, 14), w, d, rng.uniform(hmin, hmax))
            k += 1

    # The night sky and distant skyline come from the world texture
    # (skyline.jpg); the website uses the same image as its background.

    # The moon: a real sphere far away, so it stays sharp at any resolution.
    sky = json.loads((TEX / "sky.json").read_text())
    d = Vector(sky["moon_dir"]).normalized()
    dist = 480.0
    moon = sphere("Moon", dist * math.tan(math.radians(sky["moon_radius_deg"])), Vector((CX, 0, 15)) + d * dist, MATS["MoonSurface"], col, segs=48)
    moon.rotation_euler = (0, 0, math.atan2(d.y, d.x) + math.pi)

    # Street furniture: slim LED poles and low planters (no lollipop trees).
    for i in range(6):
        x = -6 + i * (width + 12) / 5
        box(f"Planter{i}", (2.6, 1.1, 0.55), (x, -7.6, 0.45), MATS["Planter"], col, bevel=0.03)
        box(f"Hedge{i}", (2.4, 0.9, 0.35), (x, -7.6, 0.85), MATS["Hedge"], col, bevel=0.12)
    for i in range(5):
        x = -3 + i * (width + 6) / 4
        cylinder(f"Pole{i}", 0.05, 6.0, (x, -9.6, 3.0), MATS["MetalBlack"], col, segs=16)
        box(f"PoleArm{i}", (0.08, 1.2, 0.08), (x, -9.0, 6.0), MATS["MetalBlack"], col, bevel=0.01)
        box(f"LampHead{i}", (0.2, 0.9, 0.04), (x, -8.9, 5.94), MATS["LampHead"], col, bevel=0.01)
        if i % 2:
            continue  # lamps 0, 2, 4 carry real lights; the heads still glow
        light = bpy.data.lights.new(f"StreetLight{i}", "POINT")
        light.energy = 830
        light.color = (1.0, 0.82, 0.6)
        light.shadow_soft_size = 0.4
        lo = bpy.data.objects.new(f"StreetLight{i}", light)
        lo.location = (x, -8.9, 5.6)
        link(lo, col)


# --------------------------------------------------------------------------
# Interior: the hero room
# --------------------------------------------------------------------------
def snake_plant(name, base, pot_r, pot_h, height, blades, col):
    """Sansevieria: tall tapered blades in a matte black pot."""
    x, y, z = base
    cylinder(name + "Pot", pot_r, pot_h, (x, y, z + pot_h / 2), MATS["Ceramic"], col, segs=40)
    cylinder(name + "Soil", pot_r * 0.92, 0.01, (x, y, z + pot_h - 0.02), MATS["Felt"], col, segs=40, bevel=0)
    rng = random.Random(hash(name) & 0xFFFF)
    for k in range(blades):
        h = height * rng.uniform(0.55, 1.0)
        w = height * rng.uniform(0.06, 0.09)
        bend = rng.uniform(0.04, 0.16) * height
        me = bpy.data.meshes.new(f"{name}Blade{k}")
        bm = bmesh.new()
        rows = []
        for i in range(9):
            t = i / 8
            half = w / 2 * (1 - t**2.2) * (0.75 + 0.25 * math.sin(t * math.pi)) + 0.001
            rows.append((bm.verts.new((-half, bend * t * t, h * t)), bm.verts.new((half, bend * t * t, h * t))))
        for i in range(8):
            bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(f"{name}Blade{k}", me)
        ob.location = (x + rng.uniform(-0.3, 0.3) * pot_r, y + rng.uniform(-0.3, 0.3) * pot_r, z + pot_h - 0.02)
        ob.rotation_euler = (rng.uniform(-0.12, 0.05), 0, rng.uniform(0, 2 * math.pi))
        me.materials.append(MATS["SnakeLeaf"])
        link(ob, col)
        sol = ob.modifiers.new("Solidify", "SOLIDIFY")
        sol.thickness = 0.004
        for p in me.polygons:
            p.use_smooth = True


def build_room():
    col = collection("Room")
    x0, x1 = CX - ROOM_W / 2, CX + ROOM_W / 2
    y0, y1 = INSET, INSET + ROOM_D
    zc = ZF + ROOM_H / 2

    # Shell: board-formed concrete, polished concrete floor
    floor = box("Floor", (ROOM_W, ROOM_D, 0.06), (CX, (y0 + y1) / 2, ZF + 0.03), MATS["ConcreteFloor"], col, bevel=0)
    world_uv(floor, 3.0, 3.0)
    box("Ceiling", (ROOM_W, ROOM_D, 0.06), (CX, (y0 + y1) / 2, ZF + ROOM_H - 0.03), MATS["Charcoal"], col, bevel=0)
    for name, size, loc in (
        ("BackWall", (ROOM_W, 0.06, ROOM_H), (CX, y1 - 0.03, zc)),
        ("LeftWall", (0.06, ROOM_D, ROOM_H), (x0 + 0.03, (y0 + y1) / 2, zc)),
        ("RightWall", (0.06, ROOM_D, ROOM_H), (x1 - 0.03, (y0 + y1) / 2, zc)),
        ("FrontWallL", (ROOM_W / 2 - 1.95, 0.12, ROOM_H), (x0 + (ROOM_W / 2 - 1.95) / 2, y0 + 0.06, zc)),
        ("FrontWallR", (ROOM_W / 2 - 1.95, 0.12, ROOM_H), (x1 - (ROOM_W / 2 - 1.95) / 2, y0 + 0.06, zc)),
    ):
        w = box(name, size, loc, MATS["ConcreteWall"], col, bevel=0)
        world_uv(w, 2.4, 2.4, (random.random(), random.random()))
    box("ShadowGap", (ROOM_W - 0.12, 0.02, 0.02), (CX, y1 - 0.07, ZF + 0.07), MATS["Felt"], col, bevel=0)

    # Slat wall behind the desk: black oak battens on felt, lit from behind.
    desk_cx = BOY_X
    sw = 3.4
    box("SlatFelt", (sw, 0.02, ROOM_H - 0.02), (desk_cx, y1 - 0.07, zc), MATS["Felt"], col, bevel=0)
    slat = box("Slats", (0.035, 0.03, ROOM_H - 0.02), (desk_cx - sw / 2 + 0.03, y1 - 0.095, zc), MATS["Slat"], col, bevel=0.003, segments=1)
    arr = slat.modifiers.new("Array", "ARRAY")
    arr.count = int((sw - 0.06) / 0.06) + 1
    arr.relative_offset_displace = (0.06 / 0.035, 0, 0)
    for sx in (-1, 1):
        box(f"CoveLED{sx}", (0.012, 0.012, ROOM_H - 0.1), (desk_cx + sx * (sw / 2 + 0.03), y1 - 0.075, zc), MATS["LimeLED"], col, bevel=0)

    # Rug: low wool, darker than the floor
    box("Rug", (3.0, 2.3, 0.015), (CX + 0.2, BOY_Y - 0.3, ZF + 0.068), MATS["Charcoal"], col, bevel=0.005)

    # Desk: black slab on steel sled legs, felt desk mat
    top_y = DESK_Y + 0.26
    box("DeskTop", (1.8, 0.58, 0.04), (desk_cx, top_y, ZF + DESK_H - 0.02), MATS["DeskBlack"], col, bevel=0.004, segments=2)
    for sx in (-0.82, 0.82):
        box(f"DeskLegFront{sx}", (0.03, 0.03, DESK_H - 0.04), (desk_cx + sx, top_y - 0.26, ZF + (DESK_H - 0.04) / 2), MATS["Steel"], col, bevel=0.003)
        box(f"DeskLegBack{sx}", (0.03, 0.03, DESK_H - 0.04), (desk_cx + sx, top_y + 0.26, ZF + (DESK_H - 0.04) / 2), MATS["Steel"], col, bevel=0.003)
        box(f"DeskFoot{sx}", (0.03, 0.55, 0.02), (desk_cx + sx, top_y, ZF + 0.01), MATS["Steel"], col, bevel=0.003)
    box("DeskMat", (0.96, 0.42, 0.003), (desk_cx - 0.04, DESK_Y + 0.22, ZF + DESK_H + 0.0015), MATS["Moss"], col, bevel=0)

    # Laptop (16-inch proportions, centered in front of character, screen facing character)
    lap = empty("Laptop", (desk_cx, DESK_Y + 0.26, ZF + DESK_H + 0.003), col)
    box("LaptopBase", (0.44, 0.30, 0.018), (0, 0, 0.009), MATS["Laptop"], col, bevel=0.006, parent=lap)
    box("Keyboard", (0.36, 0.125, 0.002), (0, 0.025, 0.019), MATS["MetalBlack"], col, bevel=0.0, parent=lap)
    hinge = empty("LaptopHinge", (0, 0.15, 0.018), col, parent=lap)
    hinge.rotation_euler = (math.radians(-12), 0, 0)
    box("LaptopLid", (0.44, 0.009, 0.295), (0, 0, 0.1475), MATS["Laptop"], col, bevel=0.004, parent=hinge)
    screen = plane_xz("LaptopScreen", 0.412, 0.257, (0, -0.0052, 0.15), MATS["Screen"], col, parent=hinge)
    # The screen's light on his face: a soft cool spot aimed up from the
    # screen at his head (the beam leaves the screen along -Y, tilted up).
    screen_light = bpy.data.lights.new("ScreenGlow", "SPOT")
    screen_light.energy = 18
    screen_light.spot_size = math.radians(75)
    screen_light.spot_blend = 0.7
    screen_light.shadow_soft_size = 0.15
    screen_light.color = (0.85, 0.93, 1.0)
    sl = bpy.data.objects.new("ScreenGlow", screen_light)
    sl.location = (0, -0.06, 0.13)
    # -Z (the beam) turned to point away from the screen and about 34 degrees
    # up in the room (the lid itself leans back 12 degrees).
    sl.rotation_euler = (math.radians(-112), 0, 0)
    link(sl, col, hinge)

    # Second monitor on a slim stand, code on screen
    mx_, my_ = desk_cx + 0.62, top_y + 0.12
    box("MonitorFoot", (0.22, 0.16, 0.01), (mx_, my_, ZF + DESK_H + 0.005), MATS["Steel"], col, bevel=0.003)
    box("MonitorNeck", (0.03, 0.02, 0.3), (mx_, my_ + 0.04, ZF + DESK_H + 0.15), MATS["Steel"], col, bevel=0.003)
    mon = empty("Monitor", (mx_, my_ + 0.01, ZF + DESK_H + 0.36), col)
    mon.rotation_euler = (0, 0, math.radians(-18))
    box("MonitorBody", (0.62, 0.025, 0.36), (0, 0, 0), MATS["DeskBlack"], col, bevel=0.004, parent=mon)
    plane_xz("MonitorScreen", 0.6, 0.338, (0, -0.0135, 0.005), MATS["CodeScreen"], col, parent=mon)

    # Desk objects, kept few: notebook, slim task light
    box("Notebook", (0.15, 0.21, 0.012), (desk_cx - 0.7, DESK_Y + 0.3, ZF + DESK_H + 0.006), MATS["Ash"], col, bevel=0.002, rot=(0, 0, 0.12))
    box("TaskLightPost", (0.012, 0.012, 0.42), (desk_cx - 0.82, top_y + 0.2, ZF + DESK_H + 0.21), MATS["Steel"], col, bevel=0.002)
    box("TaskLightArm", (0.38, 0.02, 0.012), (desk_cx - 0.64, top_y + 0.2, ZF + DESK_H + 0.42), MATS["Steel"], col, bevel=0.002)
    box("TaskLightBar", (0.34, 0.012, 0.004), (desk_cx - 0.62, top_y + 0.2, ZF + DESK_H + 0.412), MATS["Cove"], col, bevel=0)

    # Floating steel shelf above the desk, three objects
    box("Shelf", (1.2, 0.2, 0.02), (desk_cx, y1 - 0.2, ZF + 1.78), MATS["Steel"], col, bevel=0.003)
    box("ShelfLED", (1.1, 0.015, 0.005), (desk_cx, y1 - 0.14, ZF + 1.768), MATS["LimeLED"], col, bevel=0)
    for i, (dx, h) in enumerate(((-0.42, 0.24), (-0.38, 0.22), (-0.345, 0.25))):
        box(f"ShelfBook{i}", (0.03, 0.16, h), (desk_cx + dx, y1 - 0.21, ZF + 1.79 + h / 2), MATS["Slat" if i != 1 else "Ash"], col, bevel=0.003)
    sphere("ShelfSphere", 0.065, (desk_cx + 0.05, y1 - 0.2, ZF + 1.855), MATS["Ceramic"], col)
    snake_plant("ShelfPlant", (desk_cx + 0.4, y1 - 0.2, ZF + 1.79), 0.05, 0.09, 0.3, 7, col)

    # Prints above the bed (left wall), hung as a row
    for i, (name, dy) in enumerate((("poster_type", -0.75), ("poster_dots", 0.0), ("poster_lines", 0.75))):
        fr = empty(f"Print{i}", (x0 + 0.075, y1 - 1.3 + dy, ZF + 1.6), col)
        fr.rotation_euler = (0, 0, math.radians(90))
        box(f"PrintFrame{i}", (0.52, 0.025, 0.72), (0, 0, 0), MATS["DeskBlack"], col, bevel=0.003, parent=fr)
        pl = plane_xz(f"PrintArt{i}", 0.46, 0.65, (0, 0.0135, 0), MATS[name], col, parent=fr)
        pl.rotation_euler = (0, 0, math.radians(180))

    # Bed: low black platform, graphite linen
    bx = x0 + 1.05
    box("BedFrame", (1.9, 2.1, 0.22), (bx, y1 - 1.3, ZF + 0.17), MATS["Slat"], col, bevel=0.008)
    box("Mattress", (1.84, 2.02, 0.18), (bx, y1 - 1.3, ZF + 0.37), MATS["Ash"], col, bevel=0.05, segments=5)
    box("Duvet", (1.9, 1.35, 0.08), (bx, y1 - 1.62, ZF + 0.48), MATS["Charcoal"], col, bevel=0.035, segments=5)
    box("Throw", (1.92, 0.5, 0.035), (bx, y1 - 2.0, ZF + 0.53), MATS["Olive"], col, bevel=0.015, segments=4)
    for i, dx in enumerate((-0.45, 0.45)):
        box(f"Pillow{i}", (0.68, 0.36, 0.12), (bx + dx, y1 - 0.48, ZF + 0.52), MATS["Ash"], col, bevel=0.05, segments=6)
    box("Headboard", (1.9, 0.06, 0.75), (bx, y1 - 0.13, ZF + 0.6), MATS["Fabric"], col, bevel=0.02)

    # Dried branches in a tall black vase by the window
    snake_plant("FloorPlant", (x1 - 0.55, y0 + 0.85, ZF), 0.17, 0.42, 1.05, 15, col)

    # Linear pendant over the desk
    for sx in (-0.5, 0.5):
        cylinder(f"PendantWire{sx}", 0.002, 0.9, (desk_cx + sx, top_y - 0.5, ZF + ROOM_H - 0.45), MATS["Steel"], col, bevel=0, segs=8)
    box("PendantBar", (1.3, 0.05, 0.03), (desk_cx, top_y - 0.5, ZF + ROOM_H - 0.92), MATS["DeskBlack"], col, bevel=0.004)
    box("PendantDiffuser", (1.25, 0.035, 0.004), (desk_cx, top_y - 0.5, ZF + ROOM_H - 0.937), MATS["Cove"], col, bevel=0)

    # The hero window: clear glass in a slim frame, so the room reads from
    # the street and the camera passes through it.
    gw, gh = COL_W - 0.22, FLOOR_H - 0.3
    gz = HERO_FLOOR * FLOOR_H + FLOOR_H / 2
    glass = plane_xz("HeroGlass", gw, gh, (CX, INSET - 0.06, gz), MATS["HeroGlass"], col)
    glass.name = "HeroGlass"
    for name, size, off in (
        ("HeroFrameTop", (gw, 0.08, 0.06), (0, 0, gh / 2)),
        ("HeroFrameBottom", (gw, 0.08, 0.06), (0, 0, -gh / 2)),
        ("HeroFrameL", (0.06, 0.08, gh), (-gw / 2, 0, 0)),
        ("HeroFrameR", (0.06, 0.08, gh), (gw / 2, 0, 0)),
    ):
        box(name, size, (CX + off[0], INSET - 0.06, gz + off[2]), MATS["MetalBlack"], col, bevel=0.01)

    # Curtains at the opening
    for side, sx in (("L", -1), ("R", 1)):
        box(f"Curtain{side}", (0.4, 0.08, ROOM_H - 0.2), (CX + sx * 1.72, y0 + 0.3, zc - 0.05), MATS["Curtain"], col, bevel=0.03, segments=4)
    box("CurtainRail", (ROOM_W - 0.4, 0.03, 0.03), (CX, y0 + 0.25, ZF + ROOM_H - 0.12), MATS["MetalBlack"], col, bevel=0.005)


    # Lights
    def add_light(name, kind, loc, energy, color, size=0.5, rot=(0, 0, 0)):
        lt = bpy.data.lights.new(name, kind)
        lt.energy = energy
        lt.color = color
        if kind == "AREA":
            lt.size = size
        else:
            lt.shadow_soft_size = size
        o = bpy.data.objects.new(name, lt)
        o.location = loc
        o.rotation_euler = rot
        link(o, col)
        return o

    add_light("PendantLight", "AREA", (desk_cx, top_y - 0.5, ZF + ROOM_H - 0.96), 90, (0.94, 1.0, 0.95), size=1.2, rot=(0, 0, 0))
    # Lime wash grazing up the slats from the floor
    for i, dx in enumerate((-0.75, 0.75)):
        o = add_light(f"SlatWash{i}", "SPOT", (desk_cx + dx, y1 - 0.3, ZF + 0.08), 38, (0.6, 1.0, 0.25), size=0.05, rot=(math.radians(168), 0, 0))
        o.data.spot_size = math.radians(80)
        o.data.spot_blend = 1.0
    add_light("TaskLight", "POINT", (desk_cx - 0.62, top_y + 0.1, ZF + DESK_H + 0.38), 8, (0.95, 1.0, 0.96), size=0.15)
    add_light("RoomFill", "AREA", (CX, (y0 + y1) / 2, ZF + ROOM_H - 0.1), 35, (0.9, 0.96, 1.0), size=3.0)


# --------------------------------------------------------------------------
# Character: faceless, polished, built from pills and spheres
# --------------------------------------------------------------------------
def build_character():
    col = collection("Character")

    # Chair swivels; the character rides on it.
    swivel = empty("Swivel", (BOY_X, BOY_Y_MODEL, ZF), col, display="CIRCLE", size=0.4)
    cylinder("ChairBase", 0.28, 0.03, (0, 0, 0.05), MATS["MetalBlack"], col, parent=swivel)
    cylinder("ChairPost", 0.03, 0.38, (0, 0, 0.25), MATS["MetalBlack"], col, parent=swivel)
    box("ChairSeat", (0.5, 0.48, 0.08), (0, 0.02, 0.46), MATS["Fabric"], col, bevel=0.035, segments=5, parent=swivel)
    box("ChairBack", (0.46, 0.07, 0.55), (0, -0.24, 0.82), MATS["Fabric"], col, bevel=0.03, segments=5, parent=swivel, rot=(math.radians(-8), 0, 0))

    body = empty("Body", (0, 0, 0), col, parent=swivel)

    # Legs (seated: thighs forward, shins down)
    for side, sx in (("L", -0.11), ("R", 0.11)):
        capsule(f"Thigh{side}", (sx, -0.02, 0.57), (sx, 0.4, 0.57), 0.075, MATS["Pants"], col, parent=body)
        capsule(f"Shin{side}", (sx, 0.42, 0.55), (sx, 0.45, 0.12), 0.062, MATS["Pants"], col, parent=body)
        box(f"Shoe{side}", (0.12, 0.27, 0.09), (sx, 0.5, 0.06), MATS["Shoe"], col, bevel=0.04, segments=5, parent=body)
        box(f"Sole{side}", (0.125, 0.275, 0.025), (sx, 0.5, 0.017), MATS["Sole"], col, bevel=0.01, parent=body)

    # Torso leans slightly toward the desk
    torso = empty("Torso", (0, -0.04, 0.6), col, parent=body)
    torso.rotation_euler = (math.radians(-9), 0, 0)
    box("Hoodie", (0.42, 0.25, 0.56), (0, 0, 0.3), MATS["Hoodie"], col, bevel=0.11, segments=8, parent=torso)
    box("HoodRoll", (0.3, 0.12, 0.06), (0, -0.07, 0.58), MATS["Hoodie"], col, bevel=0.03, segments=6, parent=torso)
    cylinder("Neck", 0.052, 0.09, (0, 0.01, 0.62), MATS["Skin"], col, parent=torso)

    head = empty("Head", (0, 0.02, 0.77), col, parent=torso)
    # The face points +Y here (toward the laptop, before the workstation turn).
    sphere("Face", 0.15, (0, 0.012, 0), MATS["Skin"], col, scale=(0.95, 1.0, 1.1), parent=head)
    for side, sx in (("L", -0.142), ("R", 0.142)):
        sphere(f"Ear{side}", 0.03, (sx, 0.0, 0.0), MATS["Skin"], col, scale=(0.6, 1, 1.2), parent=head)

    # Hair: a cap set back from the face (so the forehead and face show),
    # a fuller nape, short sideburns, and chunky tufts: a swept fringe along
    # the hairline and a few on the crown for texture.
    sphere("HairCap", 0.158, (0, -0.032, 0.04), MATS["Hair"], col, scale=(1.04, 1.0, 0.97), parent=head)
    sphere("HairNape", 0.12, (0, -0.075, -0.035), MATS["Hair"], col, scale=(1.12, 0.9, 0.9), parent=head)
    for side, sx in (("L", -1), ("R", 1)):
        sphere(f"Sideburn{side}", 0.04, (sx * 0.133, 0.03, 0.045), MATS["Hair"], col, scale=(0.45, 1.0, 1.25), parent=head)
    # One swept fringe across the forehead, heavier on his right, plus a
    # short flick at the end so the shape reads at a distance.
    fringe = sphere("Fringe", 0.13, (0.025, 0.075, 0.1), MATS["Hair"], col, scale=(1.05, 0.5, 0.36), parent=head)
    fringe.rotation_euler = (math.radians(28), math.radians(-8), math.radians(-14))
    flick = sphere("FringeFlick", 0.06, (0.105, 0.085, 0.075), MATS["Hair"], col, scale=(0.7, 0.55, 0.5), parent=head)
    flick.rotation_euler = (math.radians(30), math.radians(-25), math.radians(-30))
    # Volume on top, pushed up and back
    quiff = sphere("HairTop", 0.115, (0.01, 0.0, 0.15), MATS["Hair"], col, scale=(1.08, 1.3, 0.38), parent=head)
    quiff.rotation_euler = (math.radians(-10), 0, math.radians(12))
    sphere("HairCrown", 0.1, (-0.01, -0.08, 0.13), MATS["Hair"], col, scale=(1.15, 1.0, 0.45), parent=head)

    # Arms: shoulder pivot seated snugly inside hoodie -> upper arm -> elbow -> forearm -> articulated hand
    arms = {}
    finger_x = (0.026, 0.009, -0.009, -0.025)
    finger_l1 = (0.036, 0.041, 0.038, 0.030)
    finger_r1 = (0.0082, 0.0085, 0.0080, 0.0070)
    finger_l2 = (0.031, 0.034, 0.031, 0.024)
    finger_r2 = (0.0070, 0.0072, 0.0068, 0.0060)
    for side, sx in (("L", -1), ("R", 1)):
        shoulder = empty(f"Shoulder{side}", (sx * 0.195, 0.01, 0.465), col, parent=torso)
        sphere(f"ShoulderCap{side}", 0.064, (0, 0, 0), MATS["Hoodie"], col, parent=shoulder, segs=32)
        elbow_local = Vector((sx * 0.02, 0.21, -0.24))
        capsule(f"UpperArm{side}", (0, 0, 0), elbow_local, 0.056, MATS["Hoodie"], col, parent=shoulder)
        elbow = empty(f"Elbow{side}", elbow_local, col, parent=shoulder)
        wrist = Vector((-sx * 0.105, 0.34, 0.05))
        capsule(f"Forearm{side}", (0, 0, 0), wrist, 0.046, MATS["Hoodie"], col, parent=elbow)
        hand = empty(f"Hand{side}", wrist, col, parent=elbow)
        box(f"Palm{side}", (0.074, 0.080, 0.024), (0, 0.040, 0), MATS["Skin"], col, bevel=0.010, segments=4, parent=hand)
        for fi in range(4):
            fx = -sx * finger_x[fi]
            f_base = empty(f"Finger{side}{fi}Base", (fx, 0.076, 0.001), col, parent=hand)
            f_base.rotation_euler = (math.radians(-16), 0, 0)
            capsule(f"Finger{side}{fi}Prox", (0, 0, 0), (0, finger_l1[fi], 0), finger_r1[fi], MATS["Skin"], col, parent=f_base)
            f_tip = empty(f"Finger{side}{fi}Tip", (0, finger_l1[fi], 0), col, parent=f_base)
            f_tip.rotation_euler = (math.radians(-26), 0, 0)
            capsule(f"Finger{side}{fi}Dist", (0, 0, 0), (0, finger_l2[fi], 0), finger_r2[fi], MATS["Skin"], col, parent=f_tip)
        t_base = empty(f"Thumb{side}Base", (-sx * 0.037, 0.030, -0.003), col, parent=hand)
        t_base.rotation_euler = (math.radians(-14), 0, sx * math.radians(34))
        capsule(f"Thumb{side}Prox", (0, 0, 0), (0, 0.030, 0), 0.0094, MATS["Skin"], col, parent=t_base)
        t_tip = empty(f"Thumb{side}Tip", (0, 0.030, 0), col, parent=t_base)
        t_tip.rotation_euler = (math.radians(-16), 0, sx * math.radians(-12))
        capsule(f"Thumb{side}Dist", (0, 0, 0), (0, 0.025, 0), 0.0084, MATS["Skin"], col, parent=t_tip)
        arms[side] = (shoulder, elbow)
    return swivel, torso, head, arms


# --------------------------------------------------------------------------
# Animation: typing loop, then the turn and a wave
# --------------------------------------------------------------------------
TURN_START = 600
TURN_END = 660


def animate_character(swivel, torso, head, arms):
    # Typing and small head nods are driven by the website's clock
    # (CityScene.jsx), so he keeps working while the scroll is still.
    # Here the arms stay on the keys until he looks up for the wave.
    for obj in (head,) + tuple(e for _, e in arms.values()):
        key(obj, 1, rotation_euler=(0, 0, 0))
    key(head, 1, rotation_euler=(math.radians(6), 0, 0))

    # Hands leave the keyboard and rest on the knees...
    shL, elL = arms["L"]
    shR, elR = arms["R"]
    for sh, el in ((shL, elL), (shR, elR)):
        key(sh, TURN_START, rotation_euler=(0, 0, 0))
        key(sh, TURN_START + 25, rotation_euler=(math.radians(-38), 0, 0))
        key(el, TURN_START, rotation_euler=(0, 0, 0))
        key(el, TURN_START + 25, rotation_euler=(math.radians(-10), 0, 0))
    key(torso, TURN_START, rotation_euler=(math.radians(-9), 0, 0))
    key(torso, TURN_END, rotation_euler=(math.radians(2), 0, 0))
    key(head, TURN_START, rotation_euler=(math.radians(6), 0, 0))
    key(head, TURN_END, rotation_euler=(math.radians(-4), 0, math.radians(6)))

    # ...then the right hand comes up for a short wave.
    key(shR, TURN_END, rotation_euler=(math.radians(-38), 0, 0))
    key(shR, TURN_END + 18, rotation_euler=(math.radians(118), math.radians(22), 0))
    key(elR, TURN_END, rotation_euler=(math.radians(-10), 0, 0))
    key(elR, TURN_END + 18, rotation_euler=(math.radians(35), 0, 0))
    for i, f in enumerate(range(TURN_END + 24, FRAME_END, 10)):
        key(elR, f, rotation_euler=(math.radians(35), math.radians(16 if i % 2 == 0 else -16), 0))

    for obj in (torso, head, shL, shR, elL, elR):
        ease_all(obj)


# --------------------------------------------------------------------------
# Camera: one continuous shot
# --------------------------------------------------------------------------
def build_camera():
    col = collection("Camera")
    cam_data = bpy.data.cameras.new("JourneyCam")
    cam_data.lens = 30
    cam_data.clip_start = 0.02
    cam_data.clip_end = 1000
    cam = bpy.data.objects.new("JourneyCam", cam_data)
    link(cam, col)
    target = empty("CamTarget", (0, 0, 0), col, display="SPHERE", size=0.1)
    track = cam.constraints.new("TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    bpy.context.scene.camera = cam

    head_z = ZF + 1.42
    # Laptop screen centre and its normal (lid tilted back 12 degrees),
    # modelled facing -Y, then turned with the workstation to face +Y.
    tilt = math.radians(12)
    screen = ws_point((BOY_X, DESK_Y + 0.4361, ZF + DESK_H + 0.1688))
    normal = Vector((0, math.cos(tilt), math.sin(tilt)))
    inside = screen + normal * 0.455  # the screen exactly fills a 40mm frame
    face = (BOY_X - 0.4, BOY_Y, ZF + 1.10)  # aim left of him: he sits right of the About text
    side = (BOY_X + 1.9, BOY_Y - 0.85, ZF + 1.42)  # beside the desk, clear of the task light
    shoulder = (BOY_X + 0.54, BOY_Y + 0.56, ZF + 1.48)  # behind him, lowered eye-level over the right shoulder
    shoulder_aim = screen + Vector((0, 0, 0.05))
    cheek = (BOY_X + 0.40, BOY_Y - 0.30, ZF + 1.16)  # past his right cheek, so the push never clips his head

    # frame: (camera location, look-at target, lens)
    shots = [
        (1, (CX + 3, -13, ZF + 0.5), (CX - 1.8, 6.2, ZF + 3.3), 24),  # close to the window; the corner, sky and moon to the right
        (100, (CX + 1.2, -6.5, ZF + 1.4), (CX + 0.4, 0.6, ZF + 1.7), 30),  # pushing in on the window
        (160, (CX + 0.6, -5.5, ZF + 1.55), (CX + 0.2, 4, ZF + 1.3), 32),  # at the window
        (205, (CX + 0.35, INSET + 0.7, ZF + 1.28), face, 28),  # inside: he faces us (About)
        (280, (CX + 0.15, INSET + 1.5, ZF + 1.24), face, 30),  # About hold, slow push
        (305, side, shoulder_aim, 30),  # round the side of the desk
        (330, shoulder, shoulder_aim, 30),  # over his shoulder, lowered perspective
        (355, cheek, screen, 34),  # past his cheek
        (380, inside, screen, 40),  # into the screen
        (470, inside, screen, 40),  # inside the laptop (site UI)
        (505, cheek, screen, 34),
        (540, shoulder, shoulder_aim, 30),  # back out over the shoulder
        (570, side, shoulder_aim, 30),  # round the desk again
        (TURN_START, (CX + 0.1, INSET + 1.8, ZF + 1.35), (BOY_X, BOY_Y, head_z - 0.25), 30),  # in front of him
        (FRAME_END, (CX + 0.05, INSET + 1.4, ZF + 1.3), (BOY_X, BOY_Y, head_z - 0.2), 32),  # he looks up, waves
    ]
    for frame, loc, aim, lens in shots:
        key(cam, frame, location=Vector(loc))
        key(target, frame, location=Vector(aim))
        cam_data.lens = lens
        cam_data.keyframe_insert("lens", frame=frame)
    ease_all(cam)
    ease_all(target)

    # Markers name each story beat for the web timeline.
    markers = bpy.context.scene.timeline_markers
    for frame, name in ((1, "street"), (160, "window"), (205, "about"), (280, "about_hold"), (330, "approach"), (380, "laptop"), (470, "laptop_end"), (540, "exit"), (TURN_START, "turn"), (FRAME_END, "contact")):
        markers.new(name, frame=frame)
    return cam


# --------------------------------------------------------------------------
# World, render settings
# --------------------------------------------------------------------------
def build_world():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("Night")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    sky = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
    sky.image = bpy.data.images.load(str(TEX / "skyline_blender.jpg"))
    world.node_tree.links.new(sky.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.0
    scene.world = world

    moon = bpy.data.lights.new("Moon", "SUN")
    moon.energy = 0.9
    moon.color = (0.62, 0.72, 1.0)
    moon.angle = math.radians(2)
    mo = bpy.data.objects.new("Moon", moon)
    mo.rotation_euler = (math.radians(52), math.radians(18), math.radians(-35))
    scene.collection.objects.link(mo)

    scene.render.engine = "BLENDER_EEVEE"
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = FRAME_END
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    ee = scene.eevee
    for attr, val in (("taa_render_samples", 64), ("use_shadows", True), ("use_raytracing", True)):
        if hasattr(ee, attr):
            setattr(ee, attr, val)
    vs = scene.view_settings
    vs.view_transform = "AgX"
    try:
        vs.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    vs.exposure = 0.3


def setup_viewports():
    """Open the file already looking through the journey camera, lit, with
    real-time playback, so pressing Space plays the shot as the viewer."""
    scene = bpy.context.scene
    scene.sync_mode = "FRAME_DROP"
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type != "VIEW_3D":
                continue
            for space in area.spaces:
                if space.type != "VIEW_3D":
                    continue
                space.region_3d.view_perspective = "CAMERA"
                space.shading.type = "MATERIAL"
                space.overlay.show_overlays = False
                space.show_gizmo = False
                space.lock_camera = False


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    out = None
    if "--out" in argv:
        out = argv[argv.index("--out") + 1]
    reset()
    build_materials()
    build_exterior()
    build_room()
    swivel, torso, head, arms = build_character()
    animate_character(swivel, torso, head, arms)
    turn_workstation()
    # Facade grid for the web (lit-window flicker on the Home view).
    bpy.context.scene["tower"] = json.dumps(
        {"floors": FLOORS, "floorH": FLOOR_H, "cols": COLS, "colW": COL_W, "glassY": INSET - 0.06, "hero": [HERO_FLOOR, HERO_COL]}
    )
    build_camera()
    build_world()
    setup_viewports()
    bpy.context.scene.frame_set(1)
    if out:
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(out).resolve()))
        print("SAVED", out)


main()
