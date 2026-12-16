---
name: portfolio-3d-scene
description: Use when modifying the 3D laptop scene, the scroll-to-zoom interaction, hand poses, the DesignCanvas interior, or any file in src/scene3d/. Also use when diagnosing performance issues related to the WebGL canvas.
---

# Portfolio 3D scene

## When to use this skill
Touching any file in `src/scene3d/`, changing the scroll timeline, modifying hand poses, or debugging the laptop camera.

## File map

| File | Role |
|---|---|
| `buildRig.js` | Pure Three.js: builds the laptop + hands, exports pose API and lights. No React. |
| `journeyPath.js` | Pure math: `Journey.stateAt(progress)` → camera position, hand pose, home opacity. |
| `journeyStore.js` | Global state machine (`pending → journey → overview → focused → fallback`). |
| `LaptopJourney.jsx` | Main orchestrator: R3F Canvas, scroll driver, mounts DesignCanvas on entry. |
| `DesignCanvas.jsx` | Figma-style canvas shown after zoom-in. Rulers, bottom toolbar, sections. |
| `canvasLayout.js` | Artboard coordinates, FLOW_ORDER, flow connectors. |
| `smoothZoom.js` | van Wijk & Nuij zoom math (not currently used in main path). |
| `StudioEnvironment.jsx` | Cheap geometry-based studio env (no EXR file needed). |
| `HomeScene.jsx` / `RobotLaptopScene.jsx` | **Legacy, NOT USED.** Do not import these. |

## Camera constants (`buildRig.js`)
```js
CAMERA = { position: [0, 4.0, 7.4], target: [0, 0.6, 0], fov: 34 }
```

## Zoom timeline (`journeyPath.js`)
```js
P = {
  text:   [0.04, 0.30],  // Home HTML fades out
  hands:  [0.08, 0.42],  // hands lift from keys
  offset: [0.16, 0.56],  // view-shift from side to center
  dolly:  [0.25, 1.00],  // camera zooms into screen
}
```
- `journey.stateAt(p).entered` is `true` at `p >= 0.985` → `DesignCanvas` mounts.
- `VIEW_SHIFT_X = -0.245` offsets the initial view on wide screens so the laptop appears on the right.
- `scrollScreens = 2.6` in `LaptopJourney` props controls total scroll height.

## Pose API (`buildRig.js`)
```js
// Drive everything with one object:
rig.apply(pose, time)   // time = seconds for typing animation

// Pose shape:
{
  lid: 104,       // screen angle in degrees
  typing: 0,      // 0 = still, 1 = tapping
  left:  { raise, spread, roll, wrist, curl, splay, thumb },   // each 0..1 (or rad)
  right: { raise, spread, roll, wrist, curl, splay, thumb },
}

// Built-in presets:
POSES.ready      // hands on keys, still (DEFAULT — always use this as start)
POSES.typing     // fingers tapping — only used when owner explicitly asks
POSES.rest
POSES.presenting
POSES.handsUp

// Helpers:
makePose({ lid, typing, both, left, right })
mixPose(a, b, t)       // linear blend
dampPose(cur, target, lambda, dt)   // exponential smooth (in-place)
poseAt(progress, keyframes)        // scroll-driven keyframe interpolation
```

**Starting pose rule:** The scroll keyframes MUST start at `'ready'`, not `'typing'`. Tapping (`typing: 1`) is never the automatic/idle state.

## Scroll keyframes default
```js
// journeyPath.js → KEYFRAMES(P.hands)
[
  { at: 0,       pose: 'ready'   },   // ← must be 'ready', not 'typing'
  { at: 0.42,    pose: 'ready'   },
  { at: 1.0,     pose: 'handsUp' },
]
```

## Performance rules
- `dpr` capped at `[1, 1.75]`. Lower to `[1, 1.25]` and disable shadows if frame rate drops.
- `frameloop="never"` when `enteredLaptop === true` (canvas is hidden; DesignCanvas is HTML).
- Pause via IntersectionObserver when off-screen.
- One directional shadow map, 1024×1024.
- No postprocessing (`EffectComposer`, bloom, etc.).
- The LaptopJourney chunk is ~987 KB pre-gzip / 267 KB gzipped. This is expected; don't inline Three.js.

## Mobile fallback
Under `prefers-reduced-motion` or no WebGL: `mode = 'fallback'`. `LaptopJourney` renders `.journey-fallback` — normal stacked `<section>` elements. All content must be fully accessible in this mode.

## Checklist before finishing any 3D change
- [ ] Starting scroll keyframe is `'ready'`, not `'typing'`
- [ ] Scene is `aria-hidden="true"` and `pointer-events: none`
- [ ] No information lives inside the canvas — all content is in HTML
- [ ] `prefers-reduced-motion` path tested: static scene or fallback renders
- [ ] No new hues added (only `--accent` as `0xC8FF00`, near-black)
- [ ] `npm run build` passes; LaptopJourney chunk did not grow unexpectedly
- [ ] Home still loads text before the canvas fades in
