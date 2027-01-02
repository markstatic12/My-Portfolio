---
name: portfolio-3d-scene
description: Use when changing the 3D keyboard, the camera route, the tile wall, the Blender script, or any file in src/stage/. Also use for performance problems with the WebGL stage.
---

# The keyboard scene

## Files (`frontend/src/stage/`)
- `stage.js`: the director. `plan()` holds the camera route as keyframes at scroll positions: `p` position, `l` target, `f` field of view, `d` focus distance, `b` blur, `c` color, `g` key glow, `s` sky glow, `w` light from behind, `v` city shape (hills, waves, bars), `m` searchlights, `n` city light. `glide.js` turns the keyframes into one curve without stops. `pose()` says how the keys stand: falling, adrift, in a swell, bowing around Enter.
- `board.js`: 61 keys, instanced by width. Each has a spring, a glow, a legend, and a pose (`x y rx rz lift`).
- `city.js`: the city of keys behind the board. Streets, windows, signs, and searchlights, all in one instanced mesh moved by a shader. Key rings run on through its streets, and the picture on the screen lights it.
- `wall.js`: 12 by 6 tiles on a curve (`RADIUS`). `gather` flies them into the screen in one of six ways (`toss`, `whirl`, `page`, `globe`, `flock`, `rain`). Each project has one picture and keeps it for `HOLD` screens of scrolling; the owner had the extra ones removed because they went by too fast to see. They are in the case dialog. The pitch itself is on the tiles from the start; there is no stand-in.
- `spill.js`: the picture leaves its frame. The GPU shrinks each frame to 16 by 9 colors, which light loose keycaps, the keys, and the city. Read it only with `readRenderTargetPixelsAsync`; a 2D canvas read stalls the page.
- `picture.js`: a picture or the pitch, bent to the screen's curve, with a line of light for progress. It writes depth, or the lens would blur it.
- `finish.js`: lens blur at half size, bloom, contrast, grain. Blur is held back beyond the focus, so the city stays readable.
- `sound.js`: key sounds made on the spot. Off until asked for.
- `blender/keyboard.py` makes `public/stage/keyboard.glb`: caps, tile, and the nine letters.

## Rules
- Judge every change on screenshots at many scroll positions, not only the resting ones.
- Blacks stay black. If the caps look brown or milky, lower `w` in the route before anything else.
- One area light only; each one costs about 4 ms on integrated graphics. It moves between "behind the board" and "the wall".
- Set the focus distance (`d`) whenever a camera keyframe moves.
- Budget: 60 fps on an integrated GPU, after `keepPace` has settled, at 1000 px wide or more.
- New shaders and pictures are warmed up in `warm()` and `enter()`, or they stutter the first time they appear.
- The canvas is `aria-hidden`; words and actions are HTML.
