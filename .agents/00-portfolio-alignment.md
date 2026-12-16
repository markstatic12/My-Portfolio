---
name: portfolio-alignment
description: Master rules for the portfolio build. Read first on every task. Defines the goal, the reference, the definition of "aligned", and the checks to run before reporting any progress.
---

# Portfolio alignment (read first, every task)

## Goal
Build the personal web portfolio of Mark Anton Ledesma Camoro (goes by Avzeroo), a 4th-year IT student focused on frontend development and UI/UX design. The site must feel rare, modern, simple but futuristic, and calm to navigate. It loads straight in and gets out of the way.

## Reference
The visual scheme comes from a dark graphic-designer portfolio poster: near-black canvas, one neon lime accent, white and gray type, a heavy grotesk "Portfolio" wordmark, dashed selection frames with square lime handles (a design-tool canvas metaphor), dark glass cards, a monochrome portrait, and lime highlighter labels. A second reference (a dark poster with an olive-green glow, a glossy gradient heading with a lime serif-italic accent, frosted glass tiles carrying tool icons, small outlined oval notes, and a white rounded-top bottom sheet) adds the atmosphere, specified in the "Atmosphere layer" of `01-design-system.md`. Take the schemes and the feeling. Do not copy its layout, text, name, or imagery. The result must be original and obviously this person's.

## The one memorable thing
Spend boldness in one place: the scripted opening (blurred screen, fake cursor drags a box around "Avzeroo", clicks it, enters the dashboard). Everything else stays quiet, disciplined, and dark. If a change adds a second showpiece, cut it.

## Non-negotiables
- No emojis anywhere (UI, copy, code comments, commit messages).
- The only intro is the approved scripted opening in `03-motion-and-interaction.md`: short, skippable, once per session. No other gimmick intros, loading performances, forced clicks, scroll hijacking, or mini-games. After the opening, navigation is the interaction.
- Palette and tokens come only from `01-design-system.md`. No new colors, radii, or fonts without writing the reason in the progress report.
- Lime is rare: about 3 to 5 percent of any screen.
- Every screen works on mobile (360px wide), with a keyboard, and with reduced motion.
- Real content only. No lorem ipsum, no fake metrics, no stock testimonials.

## Definition of aligned (a change passes only if all are true)
1. A visitor can tell within 5 seconds: who this is, what they do, and how to see their work.
2. It uses only the tokens and components in the design system.
3. Lime appears only where it marks something selected, interactive, or labeled.
4. It adds no motion beyond what `03-motion-and-interaction.md` allows.
5. It passes the checklist in `02-frontend-engineering.md` (accessibility, performance, responsive).
6. The copy follows `04-content-and-copy.md`.

## Before reporting progress
Run this self-review and include the result in the report:
- Goal check: which of the 6 points above did this change touch, and does each still hold?
- Drift check: list anything added that the brief did not ask for. Remove it or flag it.
- Token check: any hardcoded hex, px radius, or font-family outside the token file? Fix it.
- Remove one accessory: name one thing you cut for restraint.
- Open items: what is unfinished, and what you need from the owner (content, images, links).

## Progress report format
1. What changed (files touched, one line each).
2. Alignment result (the self-review above, short).
3. How to verify locally (commands and what to look at). The owner tests locally; do not generate or attach screenshots unless asked.
4. Next step proposed. Wait for approval on anything that changes direction.

## Stop and ask when
- A task would need a new color, font, section, or interaction pattern.
- The reference and an accessibility rule conflict (accessibility wins; explain the tradeoff).
- Real content (projects, images, links, copy) is missing. Use a clearly marked placeholder component, never invented content.
