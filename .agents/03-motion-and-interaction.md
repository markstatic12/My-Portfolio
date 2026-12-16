---
name: portfolio-motion-interaction
description: Rules for motion and interaction in the portfolio: one orchestrated cover moment, purposeful responses to user actions, timing, and accessibility limits.
---

# Motion and interaction

## Principle
Motion either draws attention once or confirms an action. It is never ambient decoration. The site is calm; the interaction is navigation.

## The single orchestrated moment: the scripted opening (the owner approved this exception)
A dedicated opening screen plays before the dashboard. It is a scripted "someone is using the page" sequence with a fake cursor. Total 3.5 to 4.5s, plays once per session, and is skippable at any moment.

Sequence (the screen stays blurred; the marquee is a clearing window):
1. Start (0 to 0.6s): the whole scene is heavily blurred (about 18px, slightly dimmed). The wordmark, lockup, and pill are unreadable. The fake cursor fades in at the lower right.
2. Move (0.6 to 1.2s): the fake cursor glides along a slightly curved path to a start point above and left of the wordmark.
3. Press and drag (1.2 to 2.4s): the cursor presses (small pulse) and drags diagonally to an end point below and right of the wordmark. A marquee box grows from the start point to the cursor (dashed border, lime square handles). Only the area inside the box is sharp: the letters become readable as the box sweeps over them. Everything outside the box stays blurred.
4. Cleared (2.4 to 2.9s): the box releases, covering the entire composition (lockup above, wordmark with glyph and its glow, and the year pill below), all fully sharp. The marquee settles into the SelectionFrame. Only the background outside the box stays blurred. There is no lime fill; the clearing is the highlight.
5. Click and enter (2.9 to 3.8s): the cursor moves onto the word and clicks (pulse), then the page crossfades to the dashboard (300 to 400ms). Focus moves to the dashboard heading.

Implementation of the clearing effect (use this approach):
- Render the same scene component twice in identical fixed, inset-0 layers. Layer 1 (bottom) is the blurred copy: `filter: blur(18px) brightness(.7)`, `aria-hidden="true"`, `pointer-events: none`. Layer 2 (top) is the sharp copy, the real accessible one.
- Clip the sharp layer to the marquee with `clip-path: inset(top right bottom left)`, driven by framer-motion motion values computed from the box rectangle (top = min y, left = min x, right = viewport width - max x, bottom = viewport height - max y). At the start the clip is fully closed (`inset(50% 50% 50% 50%)` or the start point).
- Draw the marquee border and handles in a third layer above both, using the same motion values, so the box and the clear area move together.
- Measure the whole composition, not just the wordmark: put one ref on the wrapper that contains the lockup, the wordmark with glyph, and the pill, and use its getBoundingClientRect. Final box = that rect plus 32px padding on all sides (extra 16px on the side where the glyph glow extends). The drag start point is the box's top-left corner and the end point is its bottom-right corner, so the final box and the cleared area are exactly the same rectangle.
- Nothing inside the composition may touch or cross the box edge: no half-clipped pill, no cut lockup, no clipped glow. Verify at 360px, 768px, and 1440px widths, and after font load (measure after document.fonts.ready).
- Do not use per-frame CSS masks or backdrop-filter holes; clip-path on a duplicate layer is cheaper and stays smooth.
- After the dashboard loads, unmount both layers.
- Reduced motion: skip the blur and cursor, show the sharp scene with an Enter button.

Rules for this sequence:
- Skip: a visible "Skip" control, Escape, Enter, or any real click or key press ends the sequence at once and goes straight to the dashboard. Real input always wins over the script.
- The fake cursor is a decorative element (aria-hidden), drawn in lime or white. It never replaces the visitor's native cursor.
- Under prefers-reduced-motion: no blur, no cursor, no drag. Show the final highlighted state for about 600ms or show it static with an "Enter" button, then continue on user action.
- Play once per session (sessionStorage flag, wrapped in try/catch). Returning visitors in the same session go straight to the dashboard.
- Drive the sequence with one framer-motion timeline or CSS keyframes driven by measured positions (use the wordmark's getBoundingClientRect to compute start and end points so it works at every viewport size). Recompute on resize before play only; do not restart mid-play.
- Animate only transform, opacity, and clip-path (the marquee clearing). Never animate blur radius or layout properties during the drag.
- Mobile: same sequence, smaller handles; the fake cursor is a small pointer tip; no touch interaction is required.
- Never block: if anything fails (script error, slow device, timer drift), fall through to the dashboard immediately.

## Allowed interactions (all respond to a user action)
- Section movement is native scrolling (see the scroll architecture in 02), with no crossfades between sections and no per-section entrance animations. The stepper reacts to the scroll: the lime line fills continuously, each node switches white to lime over 200ms (background-color only) when the line reaches it, and the active label fades in beside it. Clicking a node smooth-scrolls to its section (instant under reduced motion). Transform, opacity, and background-color only.
- Hover on interactive cards: border brightens from `--line` to a lighter white, a 150ms transition, optional lime handle appears on one corner. No lifting, no scaling, no glow.
- Project open: a card expands into its case-study view (shared-element transition via framer-motion `layoutId`), closing returns focus to the card.
- Theme or section toggle: a 200ms state change with an immediate visual confirmation.
- Rail progress line fills with scroll position (cheap, transform-based).

## Inside the laptop (owner request, 2026-12)

The owner asked for the laptop page to feel alive rather than plain. These are the only looping motions besides the cover opening, and they live only in `LaptopSite`:
- The dot-grid background drifts one cell every 30s (transform only, faint, masked away from the edges).
- The ribbon between Projects and Certificates scrolls the projects' tools sideways (48s loop, two bands in opposite directions, `aria-hidden`).
- A soft light follows a fine pointer across the background (no loop; off for touch).
- Cards rise in once on mount, staggered by 70ms (not scroll-triggered).
- The projects slideshow moves cards between front and behind in 450ms (transform and opacity), only on an arrow, dot, swipe, key, or click. It never advances on its own.
Under `prefers-reduced-motion` all of these are off and the page is static.

## Forbidden
- Scroll hijacking, parallax stacks, scroll-triggered fade-and-slide on every section, magnetic or custom cursors replacing the native one, auto-playing audio, loading screens, mini-games, looping background animation behind text. The scripted opening above is the only auto-playing sequence on the site; do not add another.

## Timing and easing
- Micro: 120 to 200ms. Transitions: 250 to 400ms. Never above 600ms except the one cover moment.
- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)` for entrances, `ease-in-out` for toggles.
- Animate only `transform` and `opacity` (plus `stroke-dashoffset` for the frame). Never animate layout properties.

## Accessibility and performance
- Wrap framer-motion in a reduced-motion check (`useReducedMotion`); every animation has a static equivalent.
- Nothing flashes more than 3 times per second.
- Keep 60fps on a mid-range phone; if a motion drops frames, remove it rather than optimizing it.
- Interactions are never the only way to reach content: everything is reachable by keyboard and by plain links.
