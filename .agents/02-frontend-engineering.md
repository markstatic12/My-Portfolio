---
name: portfolio-frontend-engineering
description: Engineering standards for the portfolio (React, Vite, plain CSS, framer-motion): structure, tokens, accessibility, responsive behavior, performance, and the pre-merge checklist.
---

# Frontend engineering

## Stack and conventions
- React + Vite, plain CSS with custom properties (no Tailwind), framer-motion for motion. Audit the repo first; if it differs, follow what exists and report the difference.
- All design tokens live in one `tokens.css`. Components consume tokens only: no hardcoded hex, no magic radii, no inline font stacks.
- One component, one folder: `Component.jsx` + `Component.css`. Class names are BEM-like and scoped by component name to avoid specificity fights (do not mix `.section` type selectors with element selectors that cancel each other).
- Content lives in data files (`projectsContent.js`, `profile.js`), never inside JSX.
- Semantic HTML first: `header`, `nav`, `main`, `section` with headings, `ul` for lists, `button` for actions, `a` for navigation.
- Small pure components, no prop drilling beyond two levels (use context for theme and active section only).

## Suggested structure
```
src/
  styles/tokens.css  base.css
  components/  SelectionFrame  IdentityGlyph  GlassCard  HighlighterLabel
               PillTag  Rail  CornerToggles  ToolStack  Nav
  sections/    Cover  About  Skills  Projects  Experience  Contact
  data/        projectsContent.js  profile.js
```

## Skills the agent must apply
- Layout: CSS grid for page structure, flexbox for components, `clamp()` for fluid type and spacing, `min()`/`max()` for widths, `aspect-ratio` for media, `dvh` units for full-height sections (not `vh`, because of mobile browser bars).
- Scroll architecture (actual current implementation): The page is NOT a simple vertical scroll. The main experience is `LaptopJourney` — a 3D WebGL scroll that zooms the camera into the laptop screen, then hands off to `DesignCanvas`. See `src/scene3d/journeyPath.js` for the camera math and `src/scene3d/LaptopJourney.jsx` for the scroll driver. The fallback path (no WebGL, or prefers-reduced-motion) renders normal stacked `<section>` elements inside `.journey-fallback`. Shared state lives in `journeyStore` (see `src/scene3d/journeyStore.js`). Hash updates use `history.replaceState`. Nav clicks in the canvas call `journeyStore.goTo(index)`. Section tops in DesignCanvas are measured after mount via `getBoundingClientRect`.
- Responsive: design mobile-first; breakpoints at 640, 960, 1280; verify 360px, 768px, 1440px. No horizontal scroll at any width.
- Theming: dark is the default and the design target. If a light theme is kept, it is derived from tokens only and must be approved first.
- Accessibility (WCAG 2.2 AA minimum):
  - Contrast: `--text-muted` and above for readable text; `--text-dim` decorative only.
  - Visible focus ring on every interactive element (2px `--accent` outline, 3px offset). Never `outline: none` without a replacement.
  - Full keyboard navigation of the section nav, toggles, and modals; logical tab order; skip link to `main`.
  - Decorative elements (handles, dot grid, glow, arrows) are `aria-hidden`. The IdentityGlyph exposes the full word via `aria-label`.
  - Touch targets at least 44px. Icon-only buttons have accessible names.
  - Honor `prefers-reduced-motion` and `prefers-color-scheme`.
- Performance:
  - The cover is text and CSS only so it paints immediately; no blocking fonts (use `font-display: swap`, preload the display font subset).
  - Images in AVIF or WebP, explicit width and height, `loading="lazy"` below the fold, `srcset` for portraits.
  - No heavy WebGL on the cover. Any ogl background is optional, lazy-loaded, paused when off-screen, and disabled under reduced motion or on low-power devices.
  - Targets: Lighthouse performance 90+, accessibility 100, CLS under 0.05, LCP under 2s locally.
- SEO and sharing: one `h1`, descriptive `title` and meta description, Open Graph image, `lang` attribute, canonical URL, favicon in lime on black.
- Robustness: error boundary around sections, safe fallbacks when images fail, no layout shift when fonts load.

## Pre-merge checklist
- [ ] Tokens only; no stray colors or radii
- [ ] Mobile 360px, tablet, and desktop checked; no horizontal scroll
- [ ] Keyboard-only walkthrough works; focus visible
- [ ] Reduced-motion mode shows everything without animation
- [ ] Console clean; no unused imports or dead CSS
- [ ] No emojis in UI, copy, comments, or commit messages
- [ ] `npm run build` passes; bundle did not grow without reason (report size delta)
