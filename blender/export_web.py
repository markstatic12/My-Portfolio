# Exports the journey scene for the website.
#   blender.exe -b blender/portfolio_journey.blend -P blender/export_web.py -- <out_dir>
# Writes <out_dir>/journey.glb (geometry, materials, lights, one "Scene"
# animation clip) and <out_dir>/journey.json (fps, frame range, per-frame
# horizontal field of view, story markers). Re-run after any Blender change.
import json
import math
import sys
from pathlib import Path

import bpy

out_dir = Path(sys.argv[sys.argv.index("--") + 1 :][0]).resolve()
out_dir.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
cam = scene.camera

# 1. Bake the Track To constraint into plain keyframes (glTF has no constraints).
for o in bpy.context.view_layer.objects:
    o.select_set(False)
cam.select_set(True)
bpy.context.view_layer.objects.active = cam
bpy.ops.nla.bake(
    frame_start=scene.frame_start,
    frame_end=scene.frame_end,
    step=1,
    only_selected=True,
    visual_keying=True,
    clear_constraints=True,
    bake_types={"OBJECT"},
)

# 2. Per-frame horizontal FOV (the web keeps horizontal framing on any aspect).
fov = []
for f in range(scene.frame_start, scene.frame_end + 1):
    scene.frame_set(f)
    fov.append(round(2 * math.atan(cam.data.sensor_width / 2 / cam.data.lens), 5))
scene.frame_set(scene.frame_start)

# 3. glTF has no area lights: turn them into point lights of similar output.
for light in bpy.data.lights:
    if light.name == "ScreenGlow" and light.type == "AREA":
        light.energy *= 0.15  # a point light this close to the screen burns a hotspot
    if light.type == "AREA":
        light.type = "POINT"
        light.shadow_soft_size = 0.3

# 4. Export only what renders (skips the boolean cutter).
glb = out_dir / "journey.glb"
bpy.ops.export_scene.gltf(
    filepath=str(glb),
    export_format="GLB",
    use_renderable=True,
    export_apply=True,
    export_cameras=True,
    export_lights=True,
    export_animations=True,
    export_animation_mode="SCENE",
    export_frame_range=True,
    export_force_sampling=True,
    export_yup=True,
    # Raw Blender values; the web scales them (cityJourney.js LIGHT_SCALE).
    export_import_convert_lighting_mode="RAW",
)

# The sky panorama ships beside the model (web background + reflections).
import shutil

shutil.copyfile(Path(bpy.data.filepath).parent / "textures" / "skyline.jpg", out_dir / "skyline.jpg")

meta = {
    "fps": scene.render.fps,
    "frameStart": scene.frame_start,
    "frameEnd": scene.frame_end,
    "camera": cam.name,
    "hfov": fov,
    "markers": {m.name: m.frame for m in sorted(scene.timeline_markers, key=lambda m: m.frame)},
    "sky": "skyline.jpg",
    "tower": json.loads(scene.get("tower", "null")),
}
(out_dir / "journey.json").write_text(json.dumps(meta))
print("EXPORTED", glb, glb.stat().st_size)
