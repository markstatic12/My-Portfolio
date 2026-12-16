# Renders preview stills of the journey scene.
#   blender.exe -b blender/portfolio_journey.blend -P blender/render_preview.py -- <outdir> <frame> [<frame> ...]
import sys
from pathlib import Path

import bpy

args = sys.argv[sys.argv.index("--") + 1 :]
outdir = Path(args[0])
frames = [int(a) for a in args[1:]]
scene = bpy.context.scene
scene.render.resolution_percentage = 50
scene.eevee.taa_render_samples = 24
for f in frames:
    scene.frame_set(f)
    scene.render.filepath = str(outdir / f"frame_{f:04d}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", f)
