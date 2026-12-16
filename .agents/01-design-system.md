---
name: portfolio-design-system
description: Palette, tokens, typography, layout, and the signature components (selection frame, glow, glass cards, highlighter labels) derived from the dark lime reference. Use for any visual work.
---

# Design system

## Color tokens (names are fixed; values may be tuned by eye against the reference)
```css
:root {
  --bg:            #0A0A0A;  /* canvas */
  --surface:       #121212;  /* cards */
  --surface-2:     #1A1A1A;  /* raised or hover */
  --line:          rgba(255,255,255,0.08);   /* card borders, dividers */
  --line-strong:   rgba(255,255,255,0.55);   /* dashed selection frame */
  --text:          #FFFFFF;
  --text-muted:    #9A9A9A;  /* body secondary; passes AA on --bg */
  --text-dim:      #5E5E5E;  /* decorative only, never for readable text */
  --accent:        #C8FF00;  /* neon lime */
  --accent-ink:    #0A0A0A;  /* text placed on lime */
  --glow:          rgba(255,255,255,0.35);   /* top spotlight */
}
```
Balance: roughly 70 percent black and near-black, 20 percent grays, 7 percent white, 3 to 5 percent lime.
Lime rules: use for selection handles, highlighter labels, the cursor mark, focus rings, one hover state, and tiny section labels. Never for body text, large fills, gradients, or borders on every card. Text on lime is always `--accent-ink`. White text on lime is forbidden.
Third-party brand colors (Figma, Photoshop, etc.) appear only inside small dark tiles for tech-stack icons.

## Typography
Families (three at most, defined once in tokens.css as --font-display, --font-body, --font-accent, --font-mono; no font-family anywhere else):
- Display and body: **Satoshi** (Fontshare, free for commercial use, self-hosted woff2, font-display: swap, preload the main weight). This is the default pick; the owner has not locked it, so swap only if told. Fallback stack: system-ui, sans-serif. Inter Tight and Geist are no longer used.
- Serif accent: **Instrument Serif Italic** (Google Fonts, self-hosted). Only for the single accent phrase on Home and the text inside OvalNotes. Never for body text or headings.
- Mono: keep the existing monospace face for tiny labels (the year pill, the school line, the footer rail).
- The hand-drawn script face (Caveat) is retired. Annotations are now OvalNotes in the serif italic.

Rules:
- Display weights 700 to 800 (not 900). Tracking -0.02em for large headings (the giant "Avzeroo" wordmark may go to -0.03em), line-height 1.0 to 1.05. Headings and the wordmark use a vertical white-to-gray gradient fill.
- Lockup above the wordmark: a small bold word plus a light italic word (for example "Frontend" bold, "developer" light italic; the italic may be Satoshi Light Italic).
- Body and UI: Satoshi 400 to 500, 14 to 16px, line length under 70 characters, line-height 1.5.
- Scale: fluid with clamp(), for example wordmark `clamp(4rem, 14vw, 13rem)`, h2 `clamp(1.75rem, 3vw, 2.5rem)`.
- Small labels (like "ABOUT ME") may be uppercase, 11px, bold, lime, letter-spaced, but only as card labels. Do not put an eyebrow above every heading.
- After any font change, re-measure the wordmark: the fingerprint glyph must equal the x-height of the neighboring "o", and the opening marquee must be measured after document.fonts.ready.

## Shape, depth, texture
- Radii: cards 20px, pills 999px, handles 2px, labels 3px. Nothing else.
- Cards: `background: linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,.01)); border: 1px solid var(--line); backdrop-filter: blur(12px);`. No drop shadows.
- Texture: a faint dot grid on `--bg` (1px dots, 24px spacing, 4 to 6 percent white). Static, CSS only.
- Spotlight: a soft radial white glow at top center, CSS gradient only, behind the cover. Subtle; it must not wash out text.
- Imagery: portraits and project images are monochrome or desaturated by default; color returns on hover or in case-study views.

## Signature components (build once, reuse)
1. SelectionFrame: 1px dashed `--line-strong` border; 8px lime square handles at the four corners and four edge midpoints; optional lime cursor arrow at the bottom-right corner. Meaning: "this object is selected." Use it on the cover and on the portrait only. Using it on every card kills the idea.
2. IdentityGlyph (the owner's choice: a fingerprint): the last "o" of the wordmark is a solid white circle holding dark fingerprint ridges (use `fingerprint-glyph.svg`), with a soft white outer glow, exactly like the reference's "Portfolio" o. Sizing rule: its diameter equals the x-height of the neighboring letters (the same size as the "o" before it), sitting on the same baseline, so it reads as a letter and not as a badge. Ridges use `--accent-ink` on a `--text` white circle. Glow: `box-shadow: 0 0 40px rgba(255,255,255,.55)`, nothing more. The glyph is decorative (aria-hidden); the full word is exposed once via aria-label on the wordmark.
3. GlassCard: as above, with an optional small lime label.
4. HighlighterLabel: lime background, `--accent-ink` text, 11 to 12px bold, 3px radius, small padding, slightly overlapping a large white numeral or heading it names.
5. PillTag: 1px outline pill (for example the year "2026") paired with a small circular arrow button.
6. Rail: footer strip with a short label on the left, year on the right, and a 1px line between them that fills with scroll progress.
7. CornerToggles: two paired half-filled circles at the top corners, used as the theme or section indicator. Must be real buttons with labels.
8. ToolStack: now built from GlassTiles (see the Atmosphere layer). The old circular chips, the hand-drawn arrow, and the "SOFTWARES" script label are retired; the OvalNote "Figma to production" annotates the tiles instead.

## Atmosphere layer (second reference: dark poster with olive-green glow, glass tiles, serif accent)
The owner shared a second reference and wants "somewhat" its design. Take the atmosphere and the details below, keep everything else in this file. Do NOT copy its orange and blue light streaks, its logo, its copy, or its ticket and QR; they are off-palette or irrelevant.

Tokens added (use only in the places named below):
```css
:root {
  --olive-900: #0F1A05;   /* start of the green glow */
  --olive-700: #2A4707;   /* deepest point of the glow */
  --glass-fill: linear-gradient(145deg, rgba(255,255,255,.20), rgba(255,255,255,.04));
  --glass-line: rgba(255,255,255,.18);
}
```
1. Atmosphere: on Home and Contact only, the canvas fades from --bg into a dark olive glow at the bottom: `linear-gradient(180deg, var(--bg) 0%, var(--bg) 55%, var(--olive-900) 80%, var(--olive-700) 100%)`. It is a tint, not an accent: it does not count toward the 3 to 5 percent lime rule, but it is the ONLY gradient wash allowed on the site. Other sections stay flat --bg with the dot grid.
2. Grain: a static film-grain overlay (an inline SVG feTurbulence or a tiny tiled PNG, 3 to 4 percent opacity, `pointer-events: none`, `aria-hidden`) over the whole page. Never animated.
3. Heading treatment: large headings use a vertical white-to-gray gradient fill (white at the top, about #9A9A9A at the bottom) with tight but not crushed tracking (-0.02em).
4. Serif accent (use exactly once, on Home): one phrase set in a high-contrast serif italic in --accent, next to the sans headline, like "You Do." in the reference. Font: Instrument Serif Italic (Google Fonts, self-host). On Home the supporting line reads "Frontend systems and UI/UX built from wireframe to" followed by the accent phrase "Spring Boot API." in the serif italic. Do not use the serif accent anywhere else except the OvalNote text.
5. OvalNote (new component): a small outlined oval (1px --line-strong border, fully rounded, transparent fill, 12 to 14px serif italic text in --text, 8px 16px padding), placed beside an element like a hand-placed annotation, slightly rotated (-3 to 3 degrees). Maximum two per screen, real content only. Home gets two: "Open to internships" near the name, and "Figma to production" near the tool tiles.
6. GlassTile (new component, used in Skills and as the small tool stack on Home): a rounded-square frosted tile, 96 to 160px, 24px radius, `background: var(--glass-fill); backdrop-filter: blur(14px) saturate(120%); border: 1px solid var(--glass-line); box-shadow: inset 0 1px 0 rgba(255,255,255,.35)`. Holds one monochrome tool logo (Figma, React, TypeScript, Vite, Spring Boot, plus others as needed) in white. Exactly ONE tile per cluster is solid --accent with an --accent-ink logo (the primary tool, Figma) as the focal point, like the green tile in the reference. Static perspective tilt: `transform: perspective(900px) rotateX(16deg) rotateY(-22deg) rotateZ(-6deg)`. Tiles overlap in a diagonal cascade. Hover or focus: the tile straightens a little (rotate to about a third of the tilt), lifts 6px, and shows its tool name; no ambient floating or looping animation. Under 560px the cascade becomes one tilted row.
7. Optional single light streak: one thin curved line in --accent fading to transparent, drawn as inline SVG behind the Skills tiles. Decorative, static, aria-hidden. Skip it if it competes with the tiles.
8. Contact sheet: the Contact section ends with a white (--text) rounded-top panel (32px top radius) holding the call to action in --accent-ink text: email, GitHub, LinkedIn, and one lime primary button. A bright lime-framed QR (rounded 20px lime frame around a white QR) is allowed only if the owner supplies a real URL to encode (for example the resume or GitHub profile); never invent one.
9. Where each piece goes: Home = atmosphere, grain, gradient heading, serif accent line, two OvalNotes, small GlassTile tool stack replacing the old circular tool chips. Skills = GlassTile cascade (the loadout visual). Contact = atmosphere plus the white sheet. About, Projects, Experience = flat --bg, grain, no new decoration.

## Layout
- Structure: calm and navigation-first. Full-viewport sections switched from the nav; no long decorative scroll. Numbered nav is allowed because the owner chose it and the sections are an ordered set.
- Navigation (owner decision: VERTICAL, never a horizontal top bar): a fixed vertical stepper on the left edge, vertically centered. Six circle nodes with icons, evenly spaced top to bottom, joined by one vertical line. Sections in order: 01 Home, 02 About, 03 Skills, 04 Projects, 05 Experience, 06 Contact. The opening screen is not a section and is not in the nav.
  - Icons (one consistent outline set, 20px, 1.75 stroke, rounded caps and joins, drawn in --accent-ink; Lucide names given, inline the SVGs or use lucide-react if it is already installed): Home = house, About = user, Skills = code-xml, Projects = folder, Experience = briefcase, Contact = mail. No emojis, no text inside the circles.
  - Colors (owner decision): upcoming nodes are solid white (--text fill, --accent-ink icon). Reached nodes are solid lime (--accent fill, --accent-ink icon). The first node is lime from the start. A node turns lime when the scroll reaches its section, and every node up to the current one stays lime, so all six are lime at the last section. Scrolling back up turns the later nodes white again. Do not retune these colors without asking.
  - Active node: lime plus a thin outer ring in --accent at 40 percent opacity (no pulsing) and its name shown beside it.
  - Size: 36px circles (28px under 560px, with a 44px hit area through padding). Gap evenly distributed over min(60dvh, 420px).
  - Progress line: a 2px --line track runs from the center of the first node to the center of the last. A lime 2px line fills it from top to bottom in step with the scroll (continuous, between the two surrounding nodes), as a scaleY transform with transform-origin top. A node turns lime at the moment the line reaches its center. The line shrinks when scrolling up.
  - Labels: the active node shows "02 About" style text to the right of the circle (--text, 14px). Other nodes show it on hover and keyboard focus only, in a small --surface tooltip.
  - Placement: left edge, 24px from the viewport edge on desktop (8px under 560px). Section content gets matching left padding: stepper width + 48px on desktop (about 56px total under 560px). The footer rail and the corner toggles stay where they are. Bind the footer rail's progress line to the same progress value so the two never disagree.
  - Behavior: a real `nav` landmark with aria-label "Sections"; each node is a link or button with an accessible name such as "About, section 2 of 6" and `aria-current="step"` on the active one; icons and the progress line are aria-hidden. Clicking a node scrolls to that section. Up and Down arrow keys move focus between nodes, Home and End jump to first and last; visible focus ring (2px --accent, 3px offset, so it shows on lime nodes too).
  - Do not add a second navigation (no top pill bar, no duplicate links in the header, no text list beside the stepper).
- Desktop: two columns inside sections, with text cards on the left (about 45 percent) and the portrait or visual on the right. Cover is a centered composition.
- Mobile: single column; the cover wordmark scales fluidly; the frame handles shrink to 6px; cards stack.
- Spacing: 4px base unit, section padding `clamp(24px, 5vw, 64px)`.
- Alignment: left-aligned reading text; the cover is the only centered composition.

## Distinctiveness warning
Near-black with a single acid-green accent is a common default. This palette is the owner's explicit choice, so keep it, but earn the distinction through the canvas-and-selection-frame idea, the identity glyph, real project content, and tight restraint. Never add the other generic tells: identical card grids with soft grey shadows, gradient washes beyond the single approved atmosphere glow, a tracked-out eyebrow above every heading, "WORD — fragment" labels, or arrows appended to every link.

## Owner exception: the laptop hero (2026-12)

The top of the page inside the laptop (`LaptopSite`) is a lime-to-olive hero with ink text and a rendered figure of the boy (`blender/render_boy.py`, output `frontend/public/images/hero-boy.webp`). This is the one place lime is used as a large fill. Everything below it follows the normal rules. Headings there use sentence case with the second word in `--font-accent` italic; no all-caps text anywhere.
