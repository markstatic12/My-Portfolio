---
name: portfolio-motion
description: Use when adding, editing, or reviewing any animation, transition, or scroll-driven behavior in this portfolio. Covers framer-motion conventions, the cover opening, the laptop journey, DesignCanvas interactions, and reduced-motion rules.
---

# Portfolio motion

## When to use this skill
Before writing any animation, transition, hover effect, or scroll-driven behavior. Also use to audit whether a change violates the "calm and navigation-first" principle.

## Principle
Motion draws attention **once** or confirms an action. It is never ambient decoration. The site is calm; the interaction is navigation.

## Timing scale (token values in `tokens.css`)
```css
--dur-micro:      150ms   /* hover color changes, tiny state confirmations */
--dur-transition: 320ms   /* panel slides, section fades, mode changes */
/* Cover opening: up to 4.5s total — the only exception */
/* Everything else: never above 600ms */
```

## Easing
```css
--ease-entrance: cubic-bezier(0.2, 0.8, 0.2, 1)   /* entrances, slides */
--ease-toggle:   ease-in-out                        /* toggles, state changes */
```

Animate only `transform`, `opacity`, and `clip-path`. Never animate `width`, `height`, `top`, `left`, `font-size`, `border-radius`, or `blur` during a transition.

## Reduced-motion (required on every animation)
```jsx
import { useReducedMotion } from 'framer-motion'
const prefersReduced = useReducedMotion()
// Either skip the animation entirely or show the final state directly.
// Cover.jsx shows a static "Enter" button when reduced.
// journeyPath.js / LaptopJourney detects via matchMedia and sets mode='fallback'.
```

## The single orchestrated moment: Cover opening
Defined in `src/sections/Cover/Cover.jsx`. ~4s, plays once per session (`sessionStorage`).
1. Blurred scene, fake cursor fades in
2. Cursor glides to composition top-left
3. Cursor presses + drags → `clip-path: inset(...)` grows (sharp layer clears)
4. Marquee settles as SelectionFrame
5. Cursor clicks → `onEnter()` called → App shows LaptopJourney

**Skip mechanism:** Any key (except Tab), any pointer click, or the visible "Skip" button calls `finishOpening()` immediately. This takes absolute priority over the script.

**After the cover:** No other auto-playing sequences. No loading animations. No per-section entrance animations.

## Scroll → LaptopJourney zoom
Driven in `LaptopJourney.jsx` by passive scroll listener → `progressRef` → `EntryScene` reads it each frame via `useFrame`. Smooth with `THREE.MathUtils.damp(smoothP, progressRef.current, 7, dt)`. The camera state is computed by `Journey.stateAt(p)` in `journeyPath.js`. Do not add `useScroll` from framer-motion here; the existing approach is frame-rate independent and already smooth.

## DesignCanvas interactions
- Section reveal on scroll: `IntersectionObserver` adds `.is-revealed` class → `opacity: 0 → 1`, `translateY(12px) → 0`, 320ms. Skipped under reduced-motion.
- Bottom toolbar pill: `transform: translateX(${activeIndex * 48}px)`, 200ms `ease-in-out`.
- Click rings: short-lived `<span>` elements with CSS keyframe pulse, removed after 360ms.
- Cursor handoff: once-only lime cursor animation on first entry, 1.4s, skipped under reduced-motion.
- Scroll up at top → `journeyStore.goTo(0)` → exits back through the laptop zoom.

## Allowed interactions (after cover)
- Navigation: `journeyStore.goTo(index)` or `scrollIntoView` with `behavior: smooth` (auto under reduced-motion).
- Hover on cards: `--line` border → lighter, 150ms, optional lime handle on one corner. No lifting, no scaling, no glow.
- Section toggle: 200ms with immediate visual confirmation.
- Rail progress line: `transform: scaleY(progress)` tied to `--journey` CSS var on `<html>`.

## Forbidden
- Scroll hijacking or touch interception.
- Parallax stacks or scroll-triggered fade-and-slide per section.
- Looping background animation while content is visible (the GradientASCII fades out as you scroll).
- Magnetic or custom cursors replacing the native cursor outside of DesignCanvas.
- Auto-playing audio.
- Any second orchestrated sequence after the cover.
- Flashing more than 3 times per second.

## Checklist before finishing any motion change
- [ ] `useReducedMotion` checked; static equivalent exists
- [ ] Only `transform` / `opacity` / `clip-path` animated
- [ ] Duration ≤ 600ms (cover is the only exception)
- [ ] No new auto-playing sequence introduced
- [ ] 60fps maintained on a mid-range phone (remove the motion rather than optimize it if it drops frames)
- [ ] Skip/keyboard path still works without animation
