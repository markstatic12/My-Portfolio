# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the `frontend/` directory.

```
npm run dev        start dev server
npm run build      production build (must pass before merging)
npm run lint       ESLint
npm run preview    preview the production build locally
```

There are no automated tests. Verification is manual: run `npm run dev` and check the browser at 360px, 768px, and 1440px widths.

## Architecture

React 19 + Vite app. No TypeScript. No Tailwind. Plain CSS with custom properties.

### Entry flow

```
App.jsx
 ├── Cover (scripted opening: fake cursor, marquee, blur-clear animation)
 └── LaptopJourney (lazy-loaded, 3D scroll experience)
      ├── EntryScene (R3F canvas: laptop + hands, scroll-driven camera zoom)
      ├── journey__home overlay (Home section HTML, fades out as you scroll)
      ├── room overlays (RoomAbout, RoomSkills on the way in; RoomContact on the way out)
      └── LaptopSite (the site on the laptop screen: Projects and Experience)
```

1. **Cover** (`src/sections/Cover/`) plays once per session. A scripted fake-cursor sequence (blur → drag marquee → click → enter). Skippable. Session-flagged via `sessionStorage`.

2. **LaptopJourney** (`src/scene3d/LaptopJourney.jsx`) is the main orchestrator. It owns a tall scroll container (`scrollScreens × 100vh`, default 2.6×). Scroll progress (0 → 1) drives the camera via `journeyPath.js → Journey.stateAt(p)`:
   - p 0.00–0.30: Home text fades out
   - p 0.08–0.42: Hands lift from keys
   - p 0.25–1.00: Camera dollies from `CAMERA.position` into the laptop screen
   - p ≥ 0.985: `entered = true` → `LaptopSite` mounts
   - Past the laptop, an exit stretch (`EXIT_SCREENS`) plays the camera back out to Contact in the room

3. **LaptopSite** (`src/sections/LaptopSite/`) is the "inside the laptop" interface: a lime hero ("Selected *work*") with a Blender render of the boy (`blender/render_boy.py`), a rounded dark sheet holding the projects slideshow (one card in front, two behind), a crossing ribbon of the projects' tools, Certificates cards, Experience rows, and a "Continue to contact" row. The front project card opens `ProjectDialog` (native `<dialog>`: video pitch, details, links, screens). It is its own scroll container; scrolling past its top returns to the room's Skills beat, past its bottom to Contact. The 3D laptop screen in the room (`scene3d/roomSkills3D.js`) draws the top of this page at 1440 x 900; update both together. Data: `projectsContent.js`, `projectMedia.js`, `certificatesContent.js`, `experienceContent.js`; regenerate placeholder images with `python frontend/scripts/make_placeholders.py`.

4. **journeyStore** (`src/scene3d/journeyStore.js`) is the global state machine (plain `useSyncExternalStore`). Modes: `pending → journey → overview → focused → fallback`. The fallback path renders normal stacked `<section>` elements (no WebGL, or prefers-reduced-motion).

### Key directories

- `src/styles/` — `tokens.css` (all design tokens) and `base.css`. Components consume tokens only; no hardcoded hex, radii, or font stacks anywhere else.
- `src/components/` — shared UI pieces. One folder per component: `Component.jsx` + `Component.css`.
- `src/sections/` — one folder per section (Cover, Home, About, Skills, Projects, Experience, Contact). Sections are rendered inside the journey (room overlays or `LaptopSite`) or as fallback `<section>` elements.
- `src/scene3d/` — 3D scene files. `buildRig.js` (pure Three.js, no React), `LaptopJourney.jsx` (R3F canvas + scroll logic), `journeyPath.js` (pure math: camera path), `cityJourney.js` (scroll beats and frame mapping for the Blender shot), `CityScene.jsx` (the shot), `canvasLayout.js` (FLOW_ORDER).
- `src/data/` — `projectsContent.js`, `profile.js`, `SectionContext.js`. Content never lives in JSX.

### Legacy / unused files
`HomeScene.jsx` and `RobotLaptopScene.jsx` exist but are **not imported anywhere in the main app**. `Nav.jsx` exists but is not rendered. `DesignCanvas.jsx` (the old Figma-style interior) is no longer imported.

## Rules (from `.agents/`)

**Alignment (`00-portfolio-alignment.md`):**
- No emojis anywhere: UI, copy, code comments, commit messages.
- Lime (`--accent: #C8FF00`) is rare — 3 to 5 percent of any screen. Use it only for selection handles, highlighter labels, the cursor mark, focus rings, and one hover state.
- The only auto-playing sequence is the scripted opening in `Cover.jsx`. No other gimmick intros, scroll hijacking, loading screens, or mini-games.
- Real content only. No lorem ipsum, no fake metrics.
- Before reporting a change, run the self-review in `00-portfolio-alignment.md`: goal check, drift check, token check, remove one accessory, list open items.

**Design system (`01-design-system.md`):**
- Tokens: `--bg`, `--surface`, `--surface-2`, `--line`, `--line-strong`, `--text`, `--text-muted`, `--text-dim`, `--accent`, `--accent-ink`, `--glow`. Atmosphere tokens (`--olive-900`, `--olive-700`, `--glass-fill`, `--glass-line`) are used only on Home and Contact.
- Fonts: `--font-display` (Satoshi), `--font-accent` (Instrument Serif Italic), `--font-mono` (Geist Mono). Never set `font-family` outside `tokens.css`.
- Radii: cards 20px, pills 999px, handles 2px, labels 3px. Nothing else.
- The olive atmosphere gradient appears on Home and Contact only. All other sections are flat `--bg`.

**Engineering (`02-frontend-engineering.md`):**
- CSS grid for page structure, flexbox for components, `clamp()` for fluid type, `dvh` (not `vh`) for full-height sections.
- Breakpoints: 640, 960, 1280. Verify at 360px, 768px, 1440px. No horizontal scroll at any width.
- WCAG 2.2 AA: `--text-muted` minimum for readable text (`--text-dim` decorative only), 2px `--accent` focus ring with 3px offset, 44px minimum touch targets, skip link to `main`.
- Decorative elements (handles, dot grid, glow, motion layers) are `aria-hidden`.
- Performance targets: Lighthouse performance 90+, accessibility 100, CLS < 0.05, LCP < 2s locally.

**Motion (`03-motion-and-interaction.md`):**
- Animate only `transform`, `opacity`, and `clip-path`. Never animate layout properties.
- Timing: micro 120–200ms, transitions 250–400ms. Nothing above 600ms except the cover opening.
- Wrap every framer-motion animation in `useReducedMotion`; every animation has a static equivalent.
- Forbidden: parallax stacks, scroll-triggered fade-and-slide per section, looping background animation behind text.

**3D scene (`05-3d-scene.md`):**
- `buildRig.js` exports `buildRig()`, `POSES`, `makePose()`, `mixPose()`, `poseAt()`, `dampPose()`, `buildLights()`, `CAMERA`.
- Drive hands via `rig.apply(pose, time)`. Pose keys: `lid` (deg), `typing` (0–1), `left`/`right` ({raise, spread, roll, wrist, curl, splay, thumb}).
- Starting pose must be `POSES.ready` (hands still on keys, `typing: 0`). `POSES.typing` (finger tapping) is never the default.
- Scene is decorative: `aria-hidden`, `pointer-events: none`. Pauses via `frameloop="never"` when `enteredLaptop` is true.

**Pre-merge checklist:**
- [ ] Tokens only; no stray colors or radii
- [ ] Mobile 360px, tablet, desktop checked; no horizontal scroll
- [ ] Keyboard-only walkthrough; focus visible
- [ ] Reduced-motion mode shows everything without animation
- [ ] Console clean; no unused imports or dead CSS
- [ ] No emojis in UI, copy, comments, or commit messages
- [ ] `npm run build` passes; report bundle size delta if it grew
