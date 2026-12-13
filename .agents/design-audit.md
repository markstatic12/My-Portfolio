# Portfolio — Senior Design Audit

Branch: `feat/portfolio-refactor` · Reviewed 2026-12-13 · Audited against `.agents/00`–`05`

Screenshots live in `.playwright-mcp/` (desktop 1440×900, mobile 390×844). Each issue below cites a screenshot and a file:line.

---

## 1. Verdict

You're about **65% of the way to "deluxe."** The ingredients are rare — a procedurally built 3D laptop, a scripted cover opening, a Figma-canvas interior, a tokenized lime-on-black system — and the code shows real craft. What holds it back from reading as studio-tier is four things: the Home hero is a flat split-screen with the title and the laptop competing, the "scroll-to-zoom" interaction has no affordance so visitors don't know what to do, section-to-section flow inside the laptop is ordinary vertical scrolling (no morph, no shared element, no shader dissolve), and two sections (Experience, Contact) are still placeholder text — which immediately breaks the "real content only" promise. The experience is ambitious; it needs tightening, not expansion.

---

## 2. Issues — Critical / High / Polish

### Critical (ship-blockers for a "deluxe" first impression)

| # | Issue | Why it matters | Fix (file → approach) |
|---|---|---|---|
| C1 | **Experience section is placeholder.** "Verified roles" card renders the literal string "Content needed: real internships, freelance roles, or certifications with dates." *(07 desktop, 15 mobile)* | `.agents/00` forbids placeholder copy. On the single section recruiters open first, you're showing a TODO. | `frontend/src/sections/Experience/Experience.jsx:30-34` → either populate real roles (internship at X, cert in Y with dates) in `profile.experienceRoles`, or hide the card entirely until there is content. |
| C2 | **Contact is also a placeholder on desktop and mobile.** Reads "Content needed: email address, GitHub profile URL, and LinkedIn profile URL" with no primary link — fallback is a "View projects" loop button. *(11 desktop, 18 mobile)* | Your email (markantoncamoro@gmail.com) is already in CLAUDE.md context; the data file just has `email: null`. The site literally has no way to contact you. | `frontend/src/data/profile.js` → set `contact.email`, `contact.github`, `contact.linkedin`. Nothing else needs to change; `Contact.jsx` already handles a filled state. |
| C3 | **No "scroll to zoom in" affordance on Home.** The laptop is static until you scroll. The only visible hint is a "Skip animation" button *(bottom-right, 03 desktop)* which implies something is auto-playing and isn't. Visitors who don't scroll never see the DesignCanvas — they just see a hero and click "View projects" and are teleported past the entire 3D moment. | The signature interaction of the site is invisible. You're spending a 3D canvas budget on a show nobody watches. | `frontend/src/scene3d/LaptopJourney.jsx:342` → add a minimal scroll cue near the laptop: a thin lime caret + hairline label `"Scroll to open"` under the trackpad, fades out at p>0.1. Static CSS, no framer-motion needed. Also rename the "Skip animation" button to `"Enter"` or `"Open laptop"`. |
| C4 | **Mobile Home has a stray lime SelectionFrame overlapping the title text.** A rectangular lime frame with corner handles sits across "Ledesma Camoro" and the serif quote. *(13 mobile)* | This reads as a bug/broken layout to a mobile recruiter in the first second. Lime is also our highest-signal color and here it fires in the wrong place. | Root cause: the 3D laptop's baked screen texture (`buildRig.js:155-180`, lime `SelectionFrame` drawn around the portrait rect) sits behind the Home text, and on narrow viewports the two stack. Fix: in `LaptopJourney.jsx:310` set `.journey__canvas { visibility: hidden }` while `homeOpacity > 0.95` on viewports < 640px (the mobile 3D scene has almost no camera dolly and barely moves anyway). Alternative: keep the canvas on mobile but set `.home { background: var(--bg) }` and pull it in front until scroll begins. |
| C5 | **Dev-mode console error storm.** `DesignCanvas.jsx` logs `console.error("...horizontal centering drift (>1px)...")` on *every scroll frame* when drift ≥ 1px, producing 99 errors in under a second during normal use. The actual drift is a consistent 5.2px. | Floods DevTools, looks broken to any reviewer who opens the inspector, and masks real errors. Also: that 5.2px drift is a real layout bug — content isn't centered in the free area. | `frontend/src/scene3d/DesignCanvas.jsx:139-155` → (a) downgrade the log from `console.error` to `console.debug` or guard it behind a `window.__DC_DEBUG` flag, and (b) fix the drift: the `freeCenterX` math uses the full viewport, but `.section-view__inner` uses `--container-max: 1200px` from `tokens.css`, so on wider viewports the inner centers against its own container, not the free area. Either recompute against the container or add `padding-right: 5px` to compensate. |

### High (the delta between "polished portfolio" and "signature")

| # | Issue | Why it matters | Fix (file → approach) |
|---|---|---|---|
| H1 | **Section-to-section flow inside DesignCanvas is standard vertical scroll + IntersectionObserver reveal.** *(07–11 desktop)* | This is the single biggest "template" moment of the site. The whole promise of entering the laptop was to escape a normal scrolling website; you build the laptop, enter it, and then … scroll normally. | `frontend/src/scene3d/DesignCanvas.jsx:333-341` → replace the stacked `.dc__flow` with a horizontal pan-and-scale between artboards, driven by a single scroll-progress value. Each section becomes a Figma "frame" on a canvas; the toolbar triggers a camera-fly to that frame (CSS `transform: translate(-x,-y) scale(z)` on `.dc__flow`, 400–600ms `cubic-bezier(0.2,0.8,0.2,1)`). The `canvasLayout.js` file already defines frame coordinates — it's wired to render flow connectors but not to drive navigation. |
| H2 | **The 3D laptop's screen is a *baked* 512×320 preview of the About page**, not the real DesignCanvas content. *(05, 06 desktop — the screen shows the "02 About" mock even at p=0.9, right before you enter)* | The screen content doesn't update, doesn't react to anything, and gives a wrong impression of what lives inside. The moment you cross p=0.985 the preview is replaced by the real UI in a hard cut — the exact opposite of a morph transition. | `frontend/src/scene3d/buildRig.js:90-187` (`createScreenTexture`) + `LaptopJourney.jsx:310-337` → render the real DesignCanvas into an offscreen DOM/`CanvasTexture` once the camera gets near (p > 0.7), and swap the baked texture out. Alternative, cheaper: around p=0.96–0.985 cross-fade the laptop screen plane to black, mount the real DesignCanvas underneath, and fade it in — a 150ms mask dissolve reads much better than today's cut. |
| H3 | **Cover → Home is a hard React state cut.** `Cover` unmounts, `LaptopJourney` mounts; no crossfade. The brief in `.agents/03:19` explicitly asks for a 300–400ms crossfade. | The site's one signature moment ends on a flash. Breaks the "calm" tone. | `frontend/src/App.jsx:146-157` → wrap the Cover/LaptopJourney swap in an `AnimatePresence` from framer-motion. Exit animation: opacity 1→0, 300ms, same easing as the cover (`cubic-bezier(0.2,0.8,0.2,1)`). LaptopJourney fades in from 0→1 under it. |
| H4 | **Hands are oversized relative to the laptop at mid-journey.** At p=0.6 and p=0.9 (05, 06), the hands eat ~45% of the frame width each and the wrists disappear off-screen. The `rigHand` function scales the hand frame by 1.9× (`buildRig.js:517`). | Reads as cartoon/CG, not studio. A premium laptop scene wants restrained hand presence or no hands at all in the close-up. | `frontend/src/scene3d/buildRig.js:517` and `journeyPath.js:42-47` → either (a) animate the hand `shoulder` further off-camera as camera dollies in (add a `hands-off` keyframe at p=0.7 that `translateZ(+2)` the shoulder groups), or (b) drop scale to 1.4× and introduce `raise=1.0` at p=0.7 so hands lift past the top of the frame. |
| H5 | **"Skip animation" button on Home is misleading.** It implies an auto-playing animation; there isn't one — nothing happens until you scroll. *(03 desktop, bottom-right of 13 mobile replay opening too)* | Visitors who don't want to watch something wait for nothing, then click "Skip" to find themselves inside the laptop with no context. | `frontend/src/scene3d/LaptopJourney.jsx:342-344` → rename to `"Enter laptop"` or `"Open workspace"`, and style it as a tertiary ghost button (not the primary action). Primary action stays `View projects` on Home. |
| H6 | **Lime violation on Home.** The "— Leonardo da Vinci" accent in the quote is `color: var(--accent)` (lime), which is text-in-body. `.agents/01` says lime is for selection handles / labels / focus rings / one hover, *never* body text. *(03 desktop, 13 mobile)* | Dilutes the lime budget and makes the quote attribution read louder than the quote itself. | `frontend/src/sections/Home/Home.css:87` → `color: var(--text-muted)`; keep the serif italic treatment. Reserve lime for the "01 Home" chip, the CTA, and the cursor. |
| H7 | **Reduced-motion pathway falls through to `.journey-fallback` which is just stacked `<section>` elements.** No GradientASCII, no scene, nothing — just vertical scrolling of bare sections. *(not shown; from `LaptopJourney.jsx:266-277`)* | For users with `prefers-reduced-motion`, the entire design language of the site evaporates. This is 10%+ of visitors. | `frontend/src/scene3d/LaptopJourney.jsx:267-277` → in fallback, still render the GradientASCII atmosphere behind Home, still render the glass toolbar as a fixed footer nav, still show the `01` / section numbers chrome. Keep the brand even when the motion is off. |
| H8 | **Projects section on mobile loads with a dim/un-revealed initial state.** *(16 mobile — DASIGConnect content appears behind a dim overlay until you scroll)* | The IntersectionObserver reveal in DesignCanvas (DesignCanvas.jsx:208) only adds `.is-revealed` to the first section; Projects isn't visible yet on nav-jump and renders dimmed. First impression on tap-through-to-projects is "is this loading?" | `frontend/src/scene3d/DesignCanvas.jsx:93-99` (`scrollToSection`) → after `scrollIntoView`, call `target.classList.add('is-revealed')` to immediately reveal the jumped-to section instead of waiting for IO. |

### Polish (small moves, outsized effect)

| # | Issue | Why it matters | Fix (file → approach) |
|---|---|---|---|
| P1 | Stray **dot-grid patch bleeds out at top-left during Cover** *(01 desktop)*. | Breaks the clean blurred vignette of the cover opening. | Check `frontend/src/App.css` / `base.css` dot-grid pseudo — add `z-index: -1` or render only once `entered` is true. |
| P2 | **Magic numbers in journey math.** `RIG_OFFSET_X`, `VIEW_SHIFT_X`, `LID_DEG` with no labeled meaning. | Next refactor will break the look because nobody will know why -0.245 exists. | `frontend/src/scene3d/journeyPath.js:19-21` → rename to `const VIEWPORT_LEFT_PUSH_FRACTION = -0.245` with a one-line comment: "Pushes the camera so the laptop screen fills the right side of the viewport on 16:9 aspect." |
| P3 | **`handoffPlayed` is a module-level `let` in DesignCanvas.jsx:22** — once played, never re-plays, even on route changes or hot reload. | Dev-only annoyance, but it also means a single accidental entry burns the handoff forever this session. | Move to a session flag that resets on `journeyStore.goTo(0)`. |
| P4 | **`.agents/00-portfolio-alignment.md:16` says the cover's clearing is also the SelectionFrame**, i.e. the lime dashed box with corner handles should remain as the SelectionFrame around "Avzeroo" when the cover is done. In the current implementation the marquee fades out before the crossfade. | Small, but the alignment doc flagged it as the signature detail. | `frontend/src/sections/Cover/Cover.jsx:281-298` → keep the marquee visible during the 300–400ms crossfade (opacity 1 → 0.6), let the SelectionFrame in the dashboard hero pick it up. |
| P5 | **Rail bottom bar on Home** includes "Replay opening" at the bottom-right — reasonable control, but rendered at body-text size on mobile *(13)*, reads as flat and competes with "View projects". | Low-priority action takes equal visual weight as primary CTA. | `frontend/src/components/Rail/Rail.jsx` → render "Replay opening" as a 12px muted label under the year, never adjacent to the CTA. |
| P6 | **Experience section currently shows the heading `"Academic track and engineering milestones"` with only one filled card.** Even when C1 is fixed with real content, an **asymmetric two-card grid** is visually weak compared to the generous spacing of Skills or Projects. | Density mismatch between sections breaks the "every section is a Figma frame" promise. | `frontend/src/sections/Experience/Experience.jsx` → when there's ≤1 role, switch to a single centered `GlassCard` with a tall timeline inside, rather than a 2-column grid with an empty cell. |
| P7 | **Cover's blurred "Avzeroo" wordmark appears green/blurred without the IdentityGlyph fingerprint hint** *(01 desktop)*. The alignment doc describes the final "o" containing the fingerprint. | Signature glyph is invisible during the signature moment. | `frontend/src/components/IdentityGlyph` → render the glyph at ~30% opacity even inside the blurred layer so it emerges into the clearing instead of appearing at the end. |
| P8 | **DesignCanvas rulers (top + left) show static 100px grid ticks regardless of zoom or free area.** *(07)* | Feels like decoration, not a working ruler — undermines the "real Figma" conceit. | `frontend/src/scene3d/DesignCanvas.jsx:159-199` → tie tick step to a notional zoom level (always 100 is fine; add minor ticks at 50; add a small "100%" zoom indicator in the top-right of the horizontal ruler). |

---

## 3. Redesign direction — three concepts for the Home experience

All three respect: lime-on-near-black palette, Satoshi + Instrument Serif typography, no emojis, Cover opening preserved, real content required. Content stays — this is about staging, not words.

### Concept A — **"The Design File"** *(camera-pan canvas, no laptop metaphor)* · ★ RECOMMENDED

**The hero idea.** Replace the laptop-as-portal metaphor with the laptop-as-*icon-inside-a-Figma-file*. The whole site **is** an infinite Figma canvas from the first second — you're already inside the design tool when the cover fades. Home, About, Skills, Projects, Experience, Contact are six artboards laid out on that canvas. Navigation is a camera pan; "scrolling" moves the camera laterally, not vertically.

**Scroll/click storyboard.**
1. Cover opens → crossfades to Home artboard framed at 100% zoom. Rulers, toolbar, lime cursor already present.
2. User scrolls → the canvas pans smoothly to the next artboard. A wayfinding indicator in the toolbar shows "01 of 06" + the current frame name.
3. The 3D laptop becomes a *static object inside the Home artboard* — a Figma component you can click. Click it → camera zooms in (same scroll-to-zoom math from today's `journeyPath.js`), and the laptop "contains" a live preview of the About artboard. Exit → camera zooms back out, continues to About.
4. Projects is a horizontal artboard containing the existing ProjectFolder, so case studies get the space they deserve.
5. Contact artboard is a true "canvas end" — space, a signature glyph, a mailto link.

**Techniques / libraries.** All CSS transforms on a single `.canvas` wrapper; one scroll-progress value drives `translate3d(-x,-y) scale(z)`. Framer-motion `useScroll` + `useTransform`. R3F only for the laptop-as-component zoom, not the main navigation. No new libraries.

**Effort.** M+ (3–5 days). Keeps `buildRig.js`, `DesignCanvas.jsx`, `canvasLayout.js`, sections. Rewrites `LaptopJourney.jsx` scroll logic and promotes DesignCanvas from "inside the laptop" to "the whole site."

**Performance.** Lower than today. Only one WebGL canvas, rendered only when the laptop-component is in frame (p > 0.6 during zoom). ASCII background becomes an optional detail, not the Home atmosphere.

**Keeps vs. changes vs. today.** Keeps all content, all section files, tokens, the 3D rig, the Cover. Changes the overall navigation model (camera-pan instead of scroll-into-laptop) and removes the current "inside vs. outside the laptop" state split.

**Why recommended.** It fixes C3, C4, H1, H2 in a single coherent move. The "Figma file" conceit is already in the DNA of your work (ruler, toolbar, SelectionFrame, cursor) — this concept makes it the *site's structure* instead of just a pattern inside one view. Morph transitions become free (they're just camera pans). The laptop becomes an Easter-egg detail rather than a mandatory interaction. Experience feels "deluxe" because it's structurally different from a scrolling website.

---

### Concept B — **"Director's Cut"** *(current laptop journey, dramatically tightened)*

**The hero idea.** Keep the laptop metaphor. Treat the zoom as a cinematic cut — three keyframes, each a composed "shot," linked by camera moves and a shader dissolve into the DesignCanvas.

**Scroll/click storyboard.**
1. Shot 1 — Wide, p=0 to 0.2: Laptop centered, hands resting, title left, Instrument Serif tagline right. Lime scroll affordance under the trackpad.
2. Shot 2 — Over-the-shoulder, p=0.2 to 0.6: Camera moves behind-right of the user, hands typing, screen shows a *real live render* of the About artboard (via CanvasTexture). "Simplicity is the ultimate sophistication" rises as a serif overlay.
3. Shot 3 — Monitor fill, p=0.6 to 0.95: Camera dollies straight into the screen, hands lift off-frame, screen content fades through a mask dissolve to the real DesignCanvas.
4. Inside DesignCanvas: horizontal pan between artboards (same as Concept A), but no "exit back to laptop" affordance — it's a one-way portal.

**Techniques / libraries.** R3F + three.js `CanvasTexture` from the actual DOM (html2canvas or a lightweight DOM-to-texture pipe), a WebGL shader for the mask dissolve. Framer-motion for the overlay type.

**Effort.** L (1–2 weeks). Heavy because the live DOM→texture pipeline and the shader dissolve are new tech; the three-shot keyframe system needs careful choreography.

**Performance.** Higher than today. CanvasTexture updates cost GPU; limit to once per shot change, not per frame.

**Keeps vs. changes.** Keeps the laptop-portal model and the sense of entering a workspace. Changes the camera path from one dolly to three shots. Live screen content eliminates the baked texture mismatch (H2).

**When to pick this.** If the laptop metaphor is emotionally load-bearing for you. Cinematic, memorable, but it's a lot of 3D work for a portfolio and the scroll-to-watch pacing can't be sped up.

---

### Concept C — **"Single Canvas, Shader Dissolves"** *(flat, no 3D, maximum typographic refinement)*

**The hero idea.** Drop the 3D laptop entirely. Home becomes a composed editorial page — large Satoshi wordmark, generous negative space, a single serif pull-quote, one oversized SelectionFrame around the portrait. Section transitions are shader dissolves (lime grain sweeping across the screen) or clip-path mask reveals.

**Scroll/click storyboard.**
1. Home: Wordmark + tagline, SelectionFrame around portrait, one lime marker under the role lockup. 90% type, 10% atmosphere.
2. Click "View projects" or scroll → full-screen lime grain sweep (300ms clip-path dissolve), reveals About. Same dissolve between every section.
3. GradientASCII atmosphere lives only on Home and Contact bookends (per `.agents/01` — atmosphere tokens are already scoped there).
4. Projects keeps the ProjectFolder, but the shared-element transition promotes a selected project card into a full-screen case-study view (framer-motion `layoutId`, already allowed in `.agents/03:44`).

**Techniques / libraries.** Framer-motion (already in), no R3F. A single SVG filter for the grain sweep. All type and transforms — zero WebGL.

**Effort.** S (1–2 days). Small code surface: delete `scene3d/`, enhance section transitions.

**Performance.** Best. Lighthouse 95+, trivial on mobile, no WebGL budget.

**Keeps vs. changes.** Keeps all content, tokens, voice. **Deletes** the 3D laptop, the hands, the Cover's fake cursor marquee (keeps only the blur-clear idea). Significant subtraction.

**When to pick this.** If the 3D work has been a drag more than a joy, or if you want the fastest path to a finished, calm, editorial portfolio. The trade-off is you lose the one thing that makes the site memorable at a glance — the 3D is currently the "what if someone remembered your site" factor.

---

## 4. Phased build plan — Concept A (The Design File)

Ordered so the biggest visual wins come first; each phase ships independently and can be merged without the next.

### Phase 0 — Content & housekeeping *(half day, zero visual change)*
**Goal.** Clear the two placeholder sections before any visual work.
- Fill `profile.contact.email`, `.github`, `.linkedin` in `frontend/src/data/profile.js`.
- Add real `profile.experienceRoles` entries (at minimum: current university role + 1 internship or cert).
- Downgrade `console.error` in `DesignCanvas.jsx:144-154` to `console.debug` behind an env flag. Fix the 5.2px drift (recompute `freeCenterX` against `--container-max`, not viewport width).
- Rename "Skip animation" → "Enter laptop" (or remove if Phase 1 lands first).

**Verify.** `npm run dev`, open at 1440 and 390; Experience shows real content, Contact has a mailto link that works, DevTools console is clean on scroll.

### Phase 1 — Camera-pan canvas *(2 days; biggest visual delta)*
**Goal.** Replace "scroll into laptop" with "scroll pans the canvas across artboards." The laptop becomes an interactive element inside the Home artboard, not a portal.

- Build a new `frontend/src/scene3d/CanvasPan.jsx` that wraps all six sections in `.canvas__artboard` divs and pans the parent `.canvas` wrapper with `translate3d(-x,-y) scale(z)`.
- Reuse `canvasLayout.js` to define artboard positions.
- Promote the current DesignCanvas toolbar (`.dc__toolbar`) to a global component; clicks call `camera.flyTo(frame)` instead of `scrollIntoView`.
- Delete the `enteredLaptop` state in `LaptopJourney.jsx`; the laptop is just a child component now.
- Keep the Cover unchanged.

**Verify.** Scroll, keyboard 1–5, and toolbar clicks all produce smooth camera pans. Lighthouse perf ≥ 90 on `npm run build`. Mobile 360px: artboards stack vertically (responsive fallback).

### Phase 2 — Laptop as interactive component *(1 day)*
**Goal.** The 3D laptop lives inside the Home artboard, clickable to zoom into a real-content About preview and back out.

- Shrink the R3F canvas to only the Home artboard's right column (already an empty `<div>` at Home.jsx:57).
- Reuse the existing `journeyPath.stateAt` math for the zoom, but bound the progress to a 0–1 "zoom state" triggered by clicking the laptop, not scroll.
- On zoom-in, render the real About artboard as a CanvasTexture on the laptop screen; on exit, camera pulls back and continues the normal pan.

**Verify.** Click the laptop — camera zooms, screen fills with the live About preview, Escape or click-outside pulls back. No performance regression (frameloop paused when laptop isn't zoomed).

### Phase 3 — Cover → Home crossfade + hand-off polish *(half day)*
**Goal.** Fix the hard cut and the signature marquee hand-off.

- In `App.jsx`, wrap the Cover/Canvas swap in `AnimatePresence`, 300ms opacity crossfade.
- In `Cover.jsx`, keep the marquee visible at 60% opacity through the crossfade so the dashboard's first SelectionFrame picks it up visually.
- Fade `IdentityGlyph` into the blurred wordmark at low opacity so the fingerprint is faintly present before the clearing reveals it.

**Verify.** Record the opening with screen capture; marquee corners fade from cover into dashboard without a visible flash.

### Phase 4 — Section morph transitions *(1 day)*
**Goal.** Between artboards, add a subtle lime-grain shader sweep for the camera pan's exit/entry edge (so pans feel "cinematic" not purely mechanical).

- SVG filter `<feTurbulence>` + `<feColorMatrix>` masked to the viewport, animated `transform: scaleX(0→1→0)` across 500ms. Only triggers on cross-artboard pans (not within a single artboard scroll).
- Guard with `useReducedMotion`.

**Verify.** All transitions remain under 600ms. Reduced-motion users get instant jumps with no grain.

### Phase 5 — Mobile audit & reduced-motion restore *(half day)*
**Goal.** Close the mobile gap identified in C4 and H7.

- At viewports < 640px, the camera-pan canvas collapses to a vertical stack (traditional scroll), but each section keeps the Figma chrome (ruler-less, toolbar pinned, section-number chip).
- Reduced-motion: same vertical stack, no pans, no shader sweep, but still the chrome and the GradientASCII atmosphere on Home/Contact.

**Verify.** 360px / 768px / 1440px walkthrough, DevTools "Emulate reduced motion" enabled. No horizontal scroll at any width. All toolbar icons remain 44px.

### Phase 6 — Live screen on the laptop & case-study shared element *(optional, 1 day)*
**Goal.** The laptop screen shows the actual canvas behind it (a mini camera view), and clicking a Project card promotes it via `layoutId` to a full-screen case-study — the one other morph `.agents/03` already green-lights.

- Live screen: render a second lower-resolution R3F canvas as a CanvasTexture of the main view; update at ~10fps.
- Project promotion: wrap each thumbnail in `motion.div layoutId="project-{id}"` and the full-screen case-study in the matching `layoutId`.

**Verify.** Click a project → smooth shared-element expand into full-screen. Escape → collapse back into the grid. 60fps on a mid-range phone.

---

### Pre-merge checklist (same as `.agents/02`)
- [ ] Tokens only; no stray colors or radii
- [ ] 360px / 768px / 1440px; no horizontal scroll
- [ ] Keyboard-only walkthrough; focus visible
- [ ] Reduced-motion shows the full experience minus animation
- [ ] Console clean; no `console.error` from DesignCanvas
- [ ] No emojis in UI, copy, comments
- [ ] `npm run build` passes; bundle size reported

---

*End of audit. Awaiting direction before any code changes.*
