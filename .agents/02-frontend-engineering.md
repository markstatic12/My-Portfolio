---
name: portfolio-frontend-engineering
description: Engineering standards for the portfolio (React, Vite, plain CSS, a three.js stage): structure, tokens, accessibility, responsive behavior, performance, and the pre-merge checklist.
---

# Frontend engineering

## Stack and conventions
- React + Vite, plain CSS with custom properties (no Tailwind), no animation library (`lenis` only smooths the mouse wheel). Audit the repo first; if it differs, follow what exists and report the difference.
- All design tokens live in one `tokens.css`. Components consume tokens only: no hardcoded hex, no magic radii, no inline font stacks.
- One component, one folder: `Component.jsx` + `Component.css`. Class names are BEM-like and scoped by component name to avoid specificity fights (do not mix `.section` type selectors with element selectors that cancel each other).
- Content lives in data files (`projectsContent.js`, `profile.js`), never inside JSX.
- Semantic HTML first: `header`, `nav`, `main`, `section` with headings, `ul` for lists, `button` for actions, `a` for navigation.
- Small pure components, no prop drilling beyond two levels (use context for theme and active section only).

## Structure
```
src/
  styles/tokens.css  base.css
  stage/       stage  board  city  wall  spill  picture  finish  glide  loop  timing  sound  bus
  components/  Stage  Header  Words  CaseDialog
  sections/    Opening  Lines  Work  Tools  Papers  Me  Enter
  data/        keyboard  projectsContent  projectMedia  light  toolsContent  profile ...
```

## Skills the agent must apply
- Layout: CSS grid for page structure, flexbox for components, `clamp()` for fluid type and spacing, `min()`/`max()` for widths, `aspect-ratio` for media, `dvh` units for full-height sections (not `vh`, because of mobile browser bars).
- Scroll architecture: one page with normal scrolling, tall sections with a sticky view, and one damped scroll position (`frame.y`) read by everything.
- Responsive: design mobile-first; one breakpoint at 800px, for layout and camera; verify 360px, 768px, 1440px. No horizontal scroll at any width.
- Theming: dark by design, from tokens. It is not a theme switch.
- Accessibility (WCAG 2.2 AA minimum):
  - Contrast: `--soft` and above for readable text.
  - Visible focus ring on every interactive element (2px `currentColor` outline, 4px offset). Never `outline: none` without a replacement.
  - Full keyboard navigation of the section nav, toggles, and modals; logical tab order; skip link to `main`.
  - Decorative elements (the canvas, drawn legends) are `aria-hidden`.
  - Touch targets at least 44px. Icon-only buttons have accessible names.
  - Honor `prefers-reduced-motion` with the `flat` page.
- Performance:
  - three.js and the scene load in their own file (about 280 KB gzipped). The shutters stay shut until the first frame, 15 seconds at most, then the `flat` page takes over.
  - Images in AVIF or WebP, explicit width and height, `loading="lazy"` below the fold.
  - A project's pictures and pitch load only when it is near.
  - Targets: Lighthouse performance 90+, accessibility 100, CLS under 0.05, LCP under 2s locally.
- SEO and sharing: one `h1`, descriptive `title` and meta description, Open Graph image, `lang` attribute, canonical URL, favicon.
- Robustness: error boundary around sections, safe fallbacks when images fail, no layout shift when fonts load.

## Pre-merge checklist
- [ ] Tokens only; no stray colors or radii
- [ ] Mobile 360px, tablet, and desktop checked; no horizontal scroll
- [ ] Keyboard-only walkthrough works; focus visible
- [ ] Reduced-motion mode shows everything without animation
- [ ] Console clean; no unused imports or dead CSS
- [ ] No emojis in UI, copy, comments, or commit messages
- [ ] `npm run build` passes; bundle did not grow without reason (report size delta)
