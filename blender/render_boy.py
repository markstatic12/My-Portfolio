# Renders the boy from the journey scene on his own, transparent background,
# for the hero inside the laptop (frontend/public/images/hero-boy.png).
#   blender.exe -b blender/portfolio_journey.blend -P blender/render_boy.py -- <out.png> [frame]
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
out = args[0]
frame = int(args[1]) if len(args) > 1 else 712

scene = bpy.context.scene
scene.frame_set(frame)

keep = set(bpy.data.collections["Character"].all_objects)
for obj in scene.objects:
    if obj not in keep and obj.type != "CAMERA":
        obj.hide_render = True
# Leave the chair out: just the boy.
for obj in keep:
    if obj.name.startswith("Chair"):
        obj.hide_render = True

head = bpy.data.objects["Head"]
torso = bpy.data.objects["Torso"]
hm = head.matrix_world
forward = (hm.to_3x3() @ Vector((0, 1, 0))).normalized()
up = Vector((0, 0, 1))
side = forward.cross(up).normalized()
head_pos = hm.translation
target = head_pos - up * 0.2


# A simple toy face so he reads as a boy at a glance: eyes, brows, a smile.
# Render-only; the room scene keeps its plain face.
def face_part(name, mesh_fn, loc, scale, material, rot=(0, 0, 0)):
    mesh_fn()
    obj = bpy.context.active_object
    obj.name = name
    obj.parent = head
    obj.location = loc
    obj.scale = scale
    obj.rotation_euler = rot
    obj.data.materials.clear()
    obj.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    return obj


eye_mat = bpy.data.materials.new("Eye")
eye_mat.use_nodes = True
bsdf = eye_mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.004, 0.004, 0.004, 1)
bsdf.inputs["Roughness"].default_value = 0.15
hair_mat = bpy.data.materials["Hair"]
for sx in (-1, 1):
    face_part(f"Eye{sx}", lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1),
              (sx * 0.05, 0.142, 0.012), (0.019, 0.012, 0.026), eye_mat)
    face_part(f"Brow{sx}", lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1),
              (sx * 0.054, 0.14, 0.062), (0.03, 0.01, 0.008), hair_mat, rot=(0, -sx * 0.18, 0))

curve = bpy.data.curves.new("Smile", "CURVE")
curve.dimensions = "3D"
curve.bevel_depth = 0.0055
curve.bevel_resolution = 4
spline = curve.splines.new("POLY")
n = 13
spline.points.add(n - 1)
for i in range(n):
    x = -0.036 + 0.072 * i / (n - 1)
    z = -0.05 + 0.016 * (x / 0.036) ** 2
    # Sit on the face sphere (radius 0.15, scale 0.95 x 1.0 x 1.1, centre y 0.012).
    y = 0.012 + 0.15 * max(0.0, 1 - (x / 0.1425) ** 2 - (z / 0.165) ** 2) ** 0.5 - 0.002
    spline.points[i].co = (x, y, z, 1)
smile = bpy.data.objects.new("Smile", curve)
scene.collection.objects.link(smile)
smile.parent = head
curve.materials.append(eye_mat)
keep.update({smile})

cam_data = bpy.data.cameras.new("BoyCam")
cam_data.lens = 70
cam = bpy.data.objects.new("BoyCam", cam_data)
scene.collection.objects.link(cam)
cam.location = target + forward * 2.5 + side * 0.6 + up * 0.15
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam


def area(name, loc, energy, color, size):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.color = color
    data.size = size
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()


area("Key", target + forward * 2.0 + side * 1.6 + up * 1.4, 200, (1.0, 0.96, 0.9), 1.6)
area("Fill", target + forward * 2.2 - side * 1.8 + up * 0.2, 70, (0.9, 0.95, 1.0), 2.0)
area("Rim", target - forward * 1.4 - side * 1.2 + up * 1.2, 220, (0.78, 1.0, 0.0), 1.2)
area("RimR", target - forward * 1.2 + side * 1.4 + up * 0.8, 120, (0.78, 1.0, 0.0), 1.0)

world = scene.world
if world and world.use_nodes:
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Strength"].default_value = 0.15

scene.render.film_transparent = True
scene.render.resolution_x = 1000
scene.render.resolution_y = 1200
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
try:
    scene.eevee.taa_render_samples = 64
except AttributeError:
    pass
scene.render.filepath = out
bpy.ops.render.render(write_still=True)
print("RENDERED", out)
