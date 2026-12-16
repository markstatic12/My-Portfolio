---
name: portfolio-3d-scene
description: The real 3D hero for the Home section (glossy black robot hands typing on a laptop, React Three Fiber). Defines the files, integration steps, performance and accessibility rules, and the path to swap in a sculpted .glb model.
---

# 3D hero scene (Home)

## What it is
A real-time WebGL scene, not an SVG or an image: a table and a detailed laptop (chamfered two-slab aluminium body, rubber feet, hinge barrel, backlit keyboard with a faint lime glow between the keys, speaker grilles, side ports, glass trackpad, thick lid with bezel, camera and a soft glass glare) whose screen shows a dark design canvas with a lime selection frame (the same idea as the opening marquee), and two articulated glossy black robot hands with armored forearms coming from the lower corners. Each hand has a plated and tapered palm with panel seams, four segmented fingers and a three-segment thumb (tapered armor segments, chrome hinge barrels, rubber fingertip pads, slightly varied typing pose), a wrist housing with cables, and a three-section forearm with seam rings, hydraulic rods and one thin lime LED strip. Lime rim lights and a small studio reflection map make the black gloss pick up the brand color. It fills the right side of Home and bleeds off the bottom edge. This is the Home "grand design".

Performance note: each hand is built from primitives and then merged into one mesh per material, so the whole scene stays at a few dozen draw calls.

## Actual files in `src/scene3d/`

The scene is fully integrated. Do not re-integrate — read the existing files first.

- `buildRig.js`: pure Three.js builder (geometry, materials, lights, camera constants). No React, no DOM. Exports `buildRig`, `buildLights`, `buildStudioEnv`, `POSES`, `makePose`, `mixPose`, `poseAt`, `dampPose`, `CAMERA`.
- `LaptopJourney.jsx`: **the main orchestrator** (not HomeScene). Owns the R3F `<Canvas>`, the scroll container, `EntryScene` (the 3D rig + scroll-driven camera), and mounts `DesignCanvas` when the camera reaches the screen. Lazy-loaded from `App.jsx`.
- `journeyPath.js`: pure math for the camera zoom. `Journey.stateAt(progress)` returns `{camera, pose, homeOpacity, entered, ...}`. The dolly runs from p=0.25 to p=1.0.
- `journeyStore.js`: global state machine. Modes: `pending | journey | overview | focused | fallback`.
- `DesignCanvas.jsx` + `DesignCanvas.css`: the "inside the laptop" Figma-style interface. Has rulers, bottom glass toolbar, scroll-revealed sections.
- `canvasLayout.js`: artboard coordinates and flow connector paths for the canvas.
- `smoothZoom.js`: van Wijk & Nuij (2003) zoom interpolation used by DesignCanvas camera math.
- `StudioEnvironment.jsx`: R3F environment map (EXR-less, built from geometry panels).

**Legacy / unused:** `HomeScene.jsx`, `HomeScene.css`, `RobotLaptopScene.jsx` exist but are NOT imported in `App.jsx`. They are a previous integration path. Do not use them.

- Dependencies: `three` ^0.187, `@react-three/fiber` ^9.8 (React 19). No drei. The 3D chunk is ~267 KB gzipped (lazy-loaded). The 987 KB pre-gzip size triggers Vite's warning; this is expected given Three.js.

## Integration (already done)
The scene is wired in `App.jsx → LaptopJourney`. To change integration behavior, edit `LaptopJourney.jsx` or `journeyPath.js`, not `HomeScene.jsx`.

## Rules
- Decorative only: no information lives inside the canvas. All real content stays in HTML.
- Motion: the hands move only in response to the visitor: scroll progress (default timeline: hands on the keys at the top of Home, hands up as Home scrolls away) or an explicit decision/event (see the pose API). There is no idle loop: the `typing` pose (finger tapping) exists but is never the default and is only used when the owner asks for it. A gentle pointer parallax (a few degrees) stays. Under prefers-reduced-motion nothing animates: the scene renders one static pose.
- Performance: render only while Home is on screen (IntersectionObserver, `frameloop` never when hidden); `dpr` capped at 1.75; one directional shadow map (1024); no postprocessing. If a mid-range phone drops frames, lower dpr to 1.25 and disable shadows first, then remove the parallax.
- Robustness: if WebGL is missing or the scene throws, the wrapper renders nothing and Home must still look complete (text plus the atmosphere glow).
- Color: only the tokens (lime from `--accent` as 0xC8FF00, near-black). No new hues. Never add orange or blue light.
- The screen texture is drawn procedurally; if the owner wants real content on it, it must be a real screenshot of their own work, never a fabricated project.
- No screenshots or recordings are produced by the agent; the owner tests locally.

## Versatile pose API (how the hands, lid and screen are controlled)
Every moving part is a named pivot, and one function drives them all: `rig.apply(pose, time)`. A pose is a plain object of numbers, so scroll, buttons, state machines or tweening libraries only have to produce a pose.

```js
pose = {
  lid: 104,        // laptop screen angle in degrees
  typing: 0,       // 0..1 finger tapping amount
  left:  { raise: 0, spread: 0, roll: 0, wrist: 0, curl: 1, splay: 0, thumb: 0 },
  right: { raise: 0, spread: 0, roll: 0, wrist: 0, curl: 1, splay: 0, thumb: 0 },
}
// raise 0..1 lift the arm into the air | spread 0..1 swing it outward | roll rad palm up / toward viewer
// wrist rad bend (negative = hand bends up) | curl 0 straight .. 1 typing .. 1.6 fist
// splay 0..1 spread fingers | thumb 0..1 open the thumb
```
- Presets in `POSES`: `ready` (hands on the keys, still), `typing`, `rest`, `presenting` (hands lifted, palms open), `handsUp`.
- Build your own with `makePose({ lid, typing, both, left, right })`, blend with `mixPose(a, b, t)`, or get a scroll-driven pose with `poseAt(progress, keyframes)`.
- `<HomeScene />` props: `pose` (a name or a pose object; wins over scroll), `keyframes` (the scroll timeline, default ready -> handsUp), `scrollTarget` (pass the scroll container element if the page does not scroll on `window`), `hands`, `tone`, `onRig(rig)`.
- Decisions and events: use the ref. `const scene = useRef(); <HomeScene ref={scene} />` then `scene.current.setPose('presenting')`, `scene.current.setPose(myPoseObject)`, `scene.current.clearPose()` to return to scroll control. Transitions are damped automatically (about 0.3 s).
- Direct control: `onRig={(rig) => ...}` gives you `rig.parts` (`lid`, `screen`, `left`, `right`, each hand with `shoulder`, `wristBend`, `fingers[]`, `thumb`), `rig.apply(pose, time)`, and `rig.setScreenTexture(texture)` (for example a real screenshot of the owner's work on the laptop screen).
- To add a new gesture, add an entry to `POSES` (numbers only) and nothing else; to add a new part (a mug, a phone), add it to the group in `buildRig` and expose it in `rig.parts`.
- A static `.glb` has no rig; if the owner later wants an animated sculpted model, the model needs its own animation clips or named bones mapped to these pose keys.

## Hands: human (default) or robot
`<HomeScene hands="human" tone={0x8d5a3b} />` is the default. `hands="robot"` gives the articulated robot version described above.
- Human hands are stylized mannequin hands (smooth tapered fingers with knuckles and nails, domed back of the hand, thumb and little-finger pads, tapering wrist and forearm), with a black sleeve cuff on the forearms. They are deliberately not photoreal: procedural skin always looks uncanny, so keep it stylized.
- `tone`: any hex number is used as the skin color (default 0x8d5a3b, a medium brown; the owner picks the final color), `'porcelain'` is a white mannequin, `'black'` is a glossy black mannequin (it reads weakly against the dark page, so avoid it unless the owner asks).
- For skin and porcelain tones the lime rim lights are dimmed to 35 percent so the skin does not turn yellow; the lime stays on the laptop edge and the screen.
- If the owner wants hands that look like their own, use a `.glb` model (see below).

## Upgrading to a sculpted model (optional, recommended for realism)
The procedural hands are articulated primitives (tapered boxes, cylinders and spheres), not a sculpted mesh. For photoreal hands, use a `.glb`:
1. Create the model from the owner's own prompt or render (or model it in Blender). Do not feed the third-party reference poster into an image-to-3D tool; make an original design.
2. Export one `.glb` with the hands, forearms and laptop, with the origin near the table center and the model resting on y = 0. Keep it under 3 MB (Draco or meshopt compression, textures 1024 px).
3. Put it in `public/models/robot-laptop.glb` and render `<HomeScene modelUrl="/models/robot-laptop.glb" />`. The component scales it to the same footprint, keeps the same lights, reflections, shadows and parallax.
4. Keep the procedural rig as the fallback if the file fails to load.

## Acceptance checklist
- [ ] Home loads text first; the scene fades in without layout shift
- [ ] Scene pauses off-screen and under `prefers-reduced-motion` does not move
- [ ] No console errors; no WebGL context warnings after navigating away and back
- [ ] 1440px, 1024px, 360px: text never overlapped, no horizontal scroll
- [ ] Lighthouse performance on Home stays above 85 on a throttled mobile profile
