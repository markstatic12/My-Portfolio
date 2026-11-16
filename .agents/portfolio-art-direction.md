---
name: portfolio-art-direction
description: Use before changing any visual or layout code in the existing portfolio. Keeps the established violet-on-near-black palette and theme toggle, audits the current build against generic-design habits, and defines the upgrades that make it distinctive, modern, and futuristic without a redesign.
---

# Portfolio Art Direction (existing project)

## Subject
Personal portfolio of Mark Anton Ledesma Camoro (goes by Avezero), a 4th-year IT student at CIT-U who specializes in frontend development and UI/UX design. Audience: recruiters and hiring managers deciding within a minute whether to keep reading. The site itself must prove frontend craft and design thinking.

## This is an existing project: audit first, then enhance
1. Read the current code before proposing anything: the Tailwind config, global CSS variables, layout components, and the hero, nav, skills, and projects sections.
2. The established palette, typeface, nav, theme toggle, and section order (Home, About, Skills, Projects, Experience, Goals, Contact) are decisions already made. Preserve them. Do not replace the palette or rebuild working components.
3. Write a short audit: what already works, and what reads as generic. Then propose changes as small, reviewable diffs, one section at a time. Wait for approval before large structural changes.
4. Extract the real design tokens from the codebase into one place (CSS variables or the Tailwind theme). If values are scattered or hardcoded, consolidate them first.

## Palette (reference values read from the running site; the code is the source of truth)
- --bg: about #06040E (near-black with a violet tint)
- --surface: about #0E0B1A (raised panels, nav pill, cards)
- --line: white at 10 to 14 percent opacity (borders, dividers)
- --text: #FFFFFF for headings, about #A9A4BC for body copy
- --violet: about #7C4DFF (fills, primary button, active indicators)
- --lavender: about #A78BFA (accent text, links, highlights)
- Light theme (existing Theme toggle): derive from the same hues. Background near #F6F4FF, ink near #0E0B1A, violet deepened to about #5B35D6 so contrast holds.

Contrast rules:
- White text on --violet fills passes. Never set small body text in --violet on --bg (about 4.2:1); use --lavender for small accent text (about 7:1).
- Body text at least 4.5:1, large text and UI components at least 3:1, in both themes.
- Both themes must be designed, not just inverted. Persist the choice and default to the system preference on first visit.

## Futuristic through behavior, with restraint
- Keep the violet glow, but make it purposeful: one light source tied to the signature interaction (it follows the lens or pointer in the hero), not a static wash behind everything. Remove decorative glows elsewhere.
- Use depth through layering, subtle borders, and shadow, not more gradients.
- Spend boldness in one place: the signature interaction (see portfolio-signature-interaction). Everything else stays quiet and disciplined.

## Upgrades to apply to the current build
- Headline: keep the heavy, tight display style, but stop coloring a single word. Create hierarchy through size, weight, and width across the whole line, or apply the violet treatment to an entire meaningful phrase. Keep tracking between -0.02em and -0.035em and check that glyphs do not collide. Line-height not below 0.95.
- Headline copy: replace the generic line with a specific claim that connects to proof (a project, a measurable outcome, or the interaction the visitor is about to use). Offer two or three options for the owner to choose from.
- Small labels such as "Focused on": use sentence case or remove them. No tracked-out all-caps eyebrows.
- Skill chips: group by purpose (build, design, backend) or connect each to a project where it was used. A flat row of identical pills tells the visitor little.
- Photo card: keep it. Add restrained depth (slight pointer-based tilt or parallax, reduced-motion safe) and make sure the name, role, and meta strip stay readable over the image at all widths.
- "Available for Internship": keep, since it is functional. Make it link to contact.
- Projects: this is where the Blueprint Lens belongs. The final screen is shown in the violet dark theme and the lens reveals a light lavender blueprint layer (grid, dashed outlines, tokens, annotations).

## Typography
- Keep the existing display family. Do not swap to a default (Inter, Roboto, Poppins) without a stated reason.
- One scale using clamp(), body line length under 75 characters, body line-height 1.5 to 1.65, sentence case throughout.

## Defaults to avoid
- Coloring one word of a headline.
- Tracked-out all-caps eyebrow labels.
- Identical cards with identical shadows for every item.
- Numbered markers (01, 02, 03) unless the content is truly a sequence.
- Right-arrow glyphs appended to every link.
- Fade-and-slide-up on every section and a hover lift on every card.
- Any decorative element that does not serve the content.

## No dull screens
Every viewport needs a focal point and at least one element that responds to input. Loading, empty, error, and 404 states are designed with the same care as the hero. No large unexplained empty areas.

## Process for each change
1. State the finding and the proposed change in two or three lines.
2. Make the smallest diff that achieves it, using existing tokens and components.
3. Check at 360, 768, 1280, and 1920 pixels in both themes, plus keyboard focus and reduced motion.
4. Before finishing, remove one decorative element and re-check the focal point.

## Rules
No emojis anywhere in UI, copy, comments, or commits. Do not introduce new dependencies without asking. Do not delete or rewrite working sections for stylistic reasons.

## Theme integration
- Final layer uses the active theme's surface and text tokens. The blueprint layer inverts it: in dark theme, a lavender-tinted light layer (about #F3F0FF) with violet (#5B35D6) grid and dashed outlines; in light theme, a deep violet-black layer with lavender lines.
- The lens ring uses --violet with a soft outer ring at low opacity. The annotation chip uses --lavender fill with near-black text.
- All colors come from CSS variables so the Theme toggle updates the lens instantly. Never hardcode hex values inside the component.
- Build it as a reusable React component that takes layers and annotations as props, so each project in the Projects section can use it.
