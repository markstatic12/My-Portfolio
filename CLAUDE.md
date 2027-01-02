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

There are no automated tests. Check changes at 360px, 768px, and 1440px wide.

## The idea: one keyboard

The whole site is one object: a backlit mechanical keyboard the size of a city. Everything Mark Anton makes comes out of it. The page is one unbroken camera move over that keyboard, through a night city made of the same keys, with one ember light. Every design decision follows from this:

- One object. Anything new must be something the keyboard does: a key pressed, lifted, relabelled, or flying off. Do not add a second object or motif.
- One light. The site's color is ember. While a project is up, the light is that project's color (`src/data/light.js`).
- One typeface: Archivo, wide for display and normal for text.
- No pictures of Mark Anton anywhere. They asked for this.

## Architecture

React 19 + Vite + three.js. No TypeScript, no Tailwind, no animation library (`lenis` only smooths the mouse wheel). Plain CSS with custom properties.

```
App.jsx                         decides `flat` (reduced motion, no WebGL) or the stage
 ├── components/Stage           the canvas, the shutters, lazy-loads src/stage/stage.js
 ├── components/Header          name, links, sound and pause buttons
 ├── components/Words/Typed     text that types itself and presses the 3D keys
 ├── sections/Opening           the keyboard types the name
 ├── sections/Lines             one sentence, typed by scrolling, over floating keys
 ├── sections/Work              six projects on a screen made of keycaps
 ├── sections/Tools             the keys carry the tools
 ├── sections/Papers            certificates fly in over the city
 ├── sections/Me                about and roles
 ├── sections/Enter             contact: the Enter key
 └── components/CaseDialog      one project in full (native <dialog>)
```

- The page scrolls normally. Sections are tall with a sticky view; `src/stage/loop.js` has the one animation frame and a damped scroll position (`frame.y`) that the canvas and the text both read. Work out state from `frame.y`, not from intersections.
- `src/stage/stage.js` is the director: `plan()` is the camera route, and `name`, `pose`, `projects`, `skills`, `papersShow`, `glows` say what happens at each scroll position. It finds sections by `data-scene`.
- `board.js` keys and their glow, `city.js` the city behind them, `wall.js` the curved screen of tiles, `spill.js` the video's colors leaving the screen, `picture.js` pictures and the pitch video, `glide.js` the camera curve, `sound.js` key sounds, `finish.js` lens blur, bloom, grain, `timing.js` how long each project holds.
- Quality scales itself: `keepPace` lowers the canvas resolution when frames are slow. It was tuned on an integrated Intel chip at 60 fps.
- Links inside the page go through `follow` in `App.jsx`. `data-land` on a section says how many screens in everything has arrived.
- The canvas is decoration. Every word and action is real HTML over it.
- `flat` shows the same content with plain pictures, no canvas and no pinned sections.
- Content lives in `src/data/`, never in JSX. Entries marked `placeholder` are never shown.

### Adding a project
1. Add it to `projectsContent.js` and `projectMedia.js`.
2. Give it a color in `LIGHT` in `light.js` (and a length in `PITCH_SECONDS` if it has a pitch).
3. Add its id to the tools it used in `toolsContent.js`. A new tool also needs a free key in `SKILL_KEYS` in `keyboard.js`.
4. Add a camera angle to `SWING` and a way to assemble to `WAYS` in `stage.js`.

### Regenerating the model
```
blender.exe -b -P blender/keyboard.py -- <wide static Archivo .ttf> frontend/public/stage/keyboard.glb
```
One unit is one key. The font file must be a static cut (wdth 125, wght about 620); Blender cannot read variable widths.
`public/stage/still-*.webp` and `public/og.jpg` are captures of the opening. Take them again if it changes.

### Not in use
The previous design is still in the tree but not imported: everything in `src/scene3d/`, `src/sections/{Cover,Home,About,Skills,Projects,Experience,Contact,LaptopSite}`, the older folders in `src/components/`, and `public/models/`.

## Rules

Details are in `.agents/`.

- No emojis anywhere: UI, copy, code comments, commit messages.
- Real content only. No invented metrics, quotes, or dates.
- Sentence case. Plain, specific copy.
- Tokens only in CSS (`src/styles/tokens.css`). Project colors live in `src/data/light.js`, scene colors in `src/stage/`.
- Buttons are keycaps: `--radius` corners, a side, and they go down when pressed.
- In CSS animate only `transform` and `opacity`.
- Anything that plays by itself needs a visible pause control and must not run under `prefers-reduced-motion`.
- WCAG 2.2 AA: 44px targets, visible focus, text at `--muted` or stronger.

**Pre-merge checklist:**
- [ ] 360px, 768px, 1440px checked; no horizontal scroll
- [ ] Keyboard-only walkthrough; focus visible
- [ ] Reduced-motion mode shows everything
- [ ] Console clean; `npm run lint` and `npm run build` pass
