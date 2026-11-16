---
name: portfolio-signature-interaction
description: Use when designing or implementing the one standout interactive feature of the portfolio. Default is the Blueprint Lens, which reveals the design and structure layer beneath each project. Includes implementation rules, fallbacks, and accessibility.
---

# Signature Interaction

## Rule
Build exactly one signature interaction and make it excellent. Every other interaction on the site stays subtle. The interaction must communicate something about the work, not just look impressive.

## Default: Blueprint Lens
Each featured project is presented as a polished final screen. A circular lens follows the pointer and reveals a second layer beneath: wireframe, spacing grid, color tokens, component labels, and short annotations explaining decisions. Releasing or leaving returns to the final design.

### Layer model
- Layer 1: final UI (image or live component).
- Layer 2: blueprint (SVG or HTML with grid, outlines, token chips, annotations).
- Optional Layer 3: code or component tree for the same region.
Layers are stacked in one container with identical dimensions so they align exactly.

### Implementation
- Track the pointer with pointer events and store position in CSS custom properties (--mx, --my) on the container.
- Reveal layer 2 using mask-image with a radial-gradient centered at var(--mx) var(--my), or clip-path: circle().
- Smooth the lens position with linear interpolation in requestAnimationFrame so it trails slightly. Stop the loop when idle.
- Lens radius grows slightly on press and shrinks on leave, using transform or custom property transitions.
- Annotations fade in only when the lens overlaps their region.
- Use transform and opacity for animation. No layout-triggering properties.
- Keep the whole feature in one component with a small, documented API: layers, annotations, radius.

### Discoverability
- A visible affordance on first view, such as a pulsing lens ring or a short label stating what to do. It disappears after first interaction.
- Cursor changes while over the interactive area.

### Fallbacks and accessibility (required)
- Touch devices: press and drag moves the lens; a tap toggles the blueprint layer for the full image.
- Keyboard: a labeled button toggles the blueprint layer; arrow keys can move between annotations.
- Screen readers: the blueprint content exists as real text in the DOM with an accessible description. The visual lens is decorative.
- prefers-reduced-motion: no trailing smoothing, no pulsing; the toggle works instantly.
- If JavaScript fails, the final UI is still visible and the blueprint is available as a static image or section.

## Alternatives (only if the user chooses one)
- Live token panel: sliders for hue, radius, density, and motion that update CSS variables site-wide in real time. Persist the choice in localStorage with a reset control.
- Spatial scroll: projects arranged in 3D with CSS perspective; scroll drives camera movement. Requires a non-3D fallback for small screens.
- Command palette: Ctrl/Cmd + K opens a searchable list of projects and actions with full keyboard support.

## Performance guardrails
- Prefer CSS first, JavaScript second, WebGL only with a clear reason and a static fallback.
- Interaction must hold 60 frames per second on a mid-range phone. Profile before shipping.
