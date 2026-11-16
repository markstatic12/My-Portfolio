---
name: portfolio-motion-system
description: Use when adding animation, transitions, scroll effects, or page transitions to the portfolio. Defines motion tokens, the single orchestrated load moment, and rules for purposeful, performant, accessible motion.
---

# Motion System

## Philosophy
Motion either explains a change or answers a person's action. Unprompted motion is limited to one orchestrated moment. Everything else waits for the visitor.

## Motion tokens
Define as CSS custom properties and reuse everywhere:
- --dur-instant: 90ms (press feedback)
- --dur-fast: 180ms (hover, toggles)
- --dur-base: 320ms (panels, reveals)
- --dur-slow: 640ms (page and layout transitions)
- --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1)
- --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)
No ad hoc durations or easings in components.

## The one orchestrated moment
Design a single page-load sequence: the headline resolves, the signature interaction wakes up, and navigation settles, in a deliberate order with staggered timing under 1.2 seconds total. This is the only unprompted choreography on the site.

## Responsive motion (welcome)
- Press, drag, expand, collapse, and confirm states that show what changed.
- Page transitions between home and project pages using the View Transitions API, with the project image morphing into the case study hero. Provide a plain fallback where unsupported.
- Scroll-linked effects using CSS scroll-driven animations (animation-timeline) where supported, with a static fallback. Use them for meaning, such as a progress indicator or a reveal tied to a diagram, not for decoration.

## Avoid
- Fade-and-slide-up on every section.
- Hover lift on every card.
- Parallax on text.
- Infinite looping decorative animation.
- Scroll hijacking.

## Technical rules
- Animate transform and opacity only. Never animate width, height, top, or left.
- Use will-change sparingly and remove it when idle.
- Use the Web Animations API or CSS for simple cases; add a library (GSAP or Motion) only when sequencing or physics requires it.
- Keep animation code declarative and colocated with the component.

## Accessibility
- Respect prefers-reduced-motion: replace movement with instant state changes or short opacity changes.
- Nothing essential is communicated by motion alone.
- No flashing content.
