# About Transition — Traveling Selection Frame + Wireframe→Design Reveal

This document records the architecture decided during Phase 1.

## Current flow (before)

`App.jsx` mounts `<LaptopJourney home={<Home />} windows=[About..Contact] />`.
`LaptopJourney` owns a tall scroll container (`scrollScreens × 100vh`, default
2.6x) that drives a window scroll progress `p` 0→1:

- p 0.00-0.30 Home overlay fades.
- p 0.08-0.42 Hands lift from keys.
- p 0.25-1.00 Camera dollies into the laptop screen plane.
- p >= 0.985 => `entered = true`, 3D canvas hides, `DesignCanvas` mounts.

`DesignCanvas` owns its own internal vertical scroller that stacks About,
Skills, Projects, Experience, Contact. A bottom-glass toolbar (dock) jumps
between them via `scrollIntoView` on the internal scroller. The window scroll
is locked (`overflow: hidden` on `<html>`) while inside the laptop.

In the hero the laptop screen already shows a "procedural About mockup"
texture (`createScreenTexture` in `buildRig.js`) with a lime 1px rectangle
and four corner handles around a portrait region (rectangle at approx.
`px=stageX+cardW+28, py=inset+topH+34+14, pw<=118, ph=156` in a 512x320 texture).

## Concept

One persistent lime selection frame (1px border + 8 handles, same as
`SelectionFrame` and the About portrait and highlight-box styling) threads
through the site, acting as a visual "selection" that travels from element to
element. A tiny "Mark" multiplayer-style cursor trails its bottom-right corner.
Section reveals come up as gray wireframe blocks first, then resolve into real
content. Dashed lime spacing guides flash their px distances; horizontal and
vertical rulers get a lime position marker that follows the cursor.

## Decided architecture

### A. Single overlay layer (`TravelingFrame`)

A new `position: fixed; inset: 0; pointer-events: none; z-index: 70`
overlay that renders:
- A `.tf__box` element: 1px lime border + 8 square handles, positioned by
  `transform: translate3d(x, y, 0)` with its `width` and `height` set to the
  current target rect. Transitioned with CSS `transform` + size for the
  clean-reverse behavior.
- A `.tf__cursor` element: lime Figma-style arrow + "Mark" name tag, offset
  from the frame's bottom-right by a small spring-lagged delta.

The overlay is mounted next to the main content in `App.jsx` so it survives
both the LaptopJourney scroll and the DesignCanvas scroll. It is driven by
one controller hook: `useTravelingFrame`.

### B. The controller: scroll-scrubbed beat machine

Target rects are computed from real DOM elements with
`getBoundingClientRect()`. Targets are identified by selector:

| Beat | Target                                                      | Scroll source               |
|------|-------------------------------------------------------------|-----------------------------|
| 0    | hidden (pre-lift-off)                                       | window scroll p < 0.72      |
| 1    | projected laptop screen portrait rect                       | window scroll p 0.72 - 1    |
| 2    | `.about__portrait-clip`                                     | DC scroll inside About      |
| 3    | `.about__phrase` (the "a clear job" highlight box)          | DC scroll inside About      |
| 4    | section lead (next section's `.section-heading-row`)        | DC scroll past About        |

Scroll is scrubbed: the frame interpolates smoothly between beats as the user
scrolls, and reversing plays them in reverse cleanly. We use plain rAF +
exponential damping (frame-rate independent) in the controller rather than
adding GSAP: this codebase already has no GSAP dependency and has a working
`--journey` CSS var and `scroll` listeners.

### C. Projecting the laptop-screen portrait to viewport coords

While `p < 1` and `entered = false` we need a viewport rect for the lime
rectangle on the laptop screen. The screen plane corners are already well
defined in `journeyPath.js::screenFrame()`. The portrait sub-rect in texture
UV is:

```
tex: w=512 h=320
rect: left=(stageX+cardW+28)/w, right=(stageX+cardW+28+pw)/w,
      top=(inset+topH+34+14)/h, bottom=(top + 156/h)
```

Those UVs map to local offsets on the 3.12 x 1.95 plane, which multiplied by
the current camera's view-projection matrix (plus the view-offset applied by
`EntryScene`) give normalized device coords, and finally pixels. The
`EntryScene` loop already has access to the live camera every frame, so the
projection is written back to `window.__trvFrame` (or a ref) alongside the
existing `--journey` write.

Because the laptop fills the viewport at `p ≈ 1`, the projected portrait rect
ends up near the About-portrait rect in DOM; the actual handoff to beat 2 is
a short cross-fade over p 0.95 - 1.0 to avoid any sub-pixel snap.

### D. Wireframe-to-design reveal (About section only)

Inside About we render a wireframe `aria-hidden="true"` layer absolutely
positioned over the real content. It is a set of gray rounded rectangles with
the same spatial layout as the real elements (one per headline line, 3 bars
for the paragraph, one block for the portrait, one pill for the nametag). A
single CSS class on `.about` (`.about.is-revealing`, `.about.is-revealed`)
controls the staggered reveal via CSS custom properties and `clip-path`:

- `about-revealing` phase (set when the frame first lands on the photo):
  - Portrait: wireframe block fades out, real image slides up with
    `clip-path: inset(100% 0 0 0)` -> `inset(0 0 0 0)` + `scale(1.06)` ->
    `scale(1)`, 600ms.
  - Nametag: fades + slides from -6px, 300ms, delay 500ms.
- `about-revealed-text` phase (triggered after the frame moves to the
  headline):
  - Headline: each line revealed via `clip-path: inset(0 100% 0 0)` -> `inset(0)`.
    Lines are split by rendering the headline as a flex-wrap of word spans
    that we assign to synthetic rows (no extra JS needed - we fake 2 lines
    via inline-flex).
  - Paragraph: 3 bar wireframes fade out; `.about__copy` fades in and the
    `.about__school` appears last.

The paragraph bars are generated by CSS gradients so no extra DOM is needed
for them. The wireframe layer is set to `visibility: hidden` and then
removed from the DOM after the transition to avoid lingering decoration.

### E. Spacing guides + live ruler markers

- Guides: dashed `.tf__guide` lines positioned once the frame is on the
  headline, showing the gap between the headline right edge and the portrait
  left edge, and the gap between the headline bottom and the paragraph top.
  Values are read live from `getBoundingClientRect()`. They fade in for 300ms,
  hold 600ms, fade out 300ms.
- Ruler markers: DesignCanvas already renders top and left rulers. We add
  a thin lime line + value chip (`.dc-ruler__cursor`) driven by
  `pointermove` on `.dc` (clientX mapped to the horizontal ruler, clientY
  mapped to the vertical ruler).

### F. Next-section handoff + dock jumps

On DC scroll, once `.about__phrase` is scrolled past the vertical mid-line,
the frame interpolates to the next section's `.section-heading-row`. Each
section exposes one by convention already. Dock button clicks (in
`DesignCanvas`) now also notify the traveling frame of the target id via a
small event bus (`travelingFrameStore`) so the frame tweens to the destination
lead element while the DC scroller animates there.

### G. Mobile + reduced motion

- `(max-width: 768px)`: the traveling frame snaps between targets with a
  150ms opacity cross-fade instead of tweening the rect. Cursor and spacing
  guides hidden. The projected "screen portrait" step is skipped.
- `(prefers-reduced-motion: reduce)`: traveling frame hidden entirely.
  Wireframe reveal becomes a simple opacity fade. DC rulers keep their lime
  markers but without animation.

### H. Performance

- `transform`, `opacity`, `clip-path` only.
- Overlay elements use `will-change: transform` only during active beats and
  clear it once a beat completes.
- When `entered=true` and the hero is off-screen, R3F frameloop is already
  `'never'` - no change needed.
- Rect measurements are cached and only recomputed on resize or when a beat
  changes.

### I. Easing + timing (one shared scale)

- `--ease-travel: cubic-bezier(0.22, 0.75, 0.28, 1)` (shared with
  existing `--ease-entrance` family but a touch slower on the exit).
- Beat durations:
  - projected-to-photo: ~700ms
  - photo-to-headline: ~650ms
  - headline-to-next-section: ~750ms
- Overshoot: ~1.03 scale peak at 55% through beats 2 and 3, settling to 1.

## Deliverables (checklist used by Phases 2-5)

- [x] Plan written to `.agents/about-transition-plan.md`.
- [ ] `TravelingFrame` + `useTravelingFrame` controller.
- [ ] Screen portrait projection hook into `EntryScene`.
- [ ] Wireframe layer + staggered reveal classes on About.
- [ ] Dashed spacing guides.
- [ ] Ruler cursor markers on DC.
- [ ] Next-section + dock dispatch wiring.
- [ ] Reduced motion + mobile paths.
- [ ] Lint + build pass.
- [ ] Conventions written back into the motion skill + CLAUDE.md.
