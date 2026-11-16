---
name: portfolio-concept-direction
description: Use when building or changing any themed section of the portfolio. Defines the combined Valorant-and-anime concept, which section owns which idea, the palette roles that keep the eye focused, and the budgets that keep it fast and skippable. Takes precedence over palette values in other skills.
---

# Portfolio Concept Direction

## Concept
A Valorant match told as an anime season, with the owner as the agent. The site must stay a clear, fast portfolio first: role, projects, and contact reachable within seconds. The theme frames the work and never hides it.

## Section ownership (one star per viewport)
- Intro: agent select. The owner's portrait on a card, name, role, four ability slots mapped to core skills (Frontend, UI/UX, plus two the owner chooses). A lock-in action enters the site. Always include a visible Skip intro. Remember the choice for the session.
- Skills: loadout. Selecting a tool filters Projects by that tool. Show the active filter and a clear reset.
- Projects: episodes. Title card, one-line synopsis, stack, and a next-episode link. The episode page uses the Blueprint Lens from portfolio-signature-interaction.
- Experience and Goals: match recap. Scoreboard style summary and a round-by-round timeline. Numbered rounds are acceptable here because the content is a true sequence.
- About: manga panels, at most four panels, short copy.
- Global: crosshair cursor on pointer devices only. A small settings panel controls accent color, crosshair thickness and gap, and motion level, and updates CSS variables site-wide. Persist the settings and provide a reset.

## Palette roles (code tokens are the source of truth; reference values below)
- --bg #06040E, --surface #0E0B1A, --line white at 10 to 14 percent.
- --violet #7C4DFF for fills and primary actions. --lavender #A78BFA for accent text and active states.
- --impact #FF5A7A reserved for the single focal moment: crosshair center, lock-in flash, impact frame, active target. Light theme: #D93A5C.
- --blueprint #F3F0FF, used only inside the lens layer.
- Distribution: about 88 percent neutrals, 10 percent violet and lavender, 2 percent impact.
- Small text never uses --violet on --bg. Use --lavender. Body text at least 4.5:1 in both themes.

## Focus rules
- One focal point per viewport, and one concept active per section.
- Dim non-active siblings to about 50 percent opacity when an item is hovered or selected.
- Speed lines, halftone, and grain stay at 6 to 10 percent white and sit behind content.
- Only the focal element animates. Never run more than one looping animation at a time.

## Budgets
- Intro sequence under 6 seconds total, interruptible at any moment, skippable by keyboard.
- No more than two impact frames on the whole site, each under 400 ms.
- Total JavaScript for themed interactions under 150 KB compressed. Lazy-load the episode page interactions.
- Maintain 60 fps on a mid-range phone.

## Responsive and fallbacks
- Mobile: agent select becomes a vertical or swipeable card stack. No custom cursor. Lens works by press and drag, with a tap toggle.
- prefers-reduced-motion: no speed lines, no impact frames, no cursor trailing, instant state changes.
- Keyboard: every ability slot, filter, panel control, and the lens toggle is reachable and operable, with visible focus.
- Without JavaScript: static hero, project list, and contact remain usable.

## Originality and legal
Use original artwork, icons, typography, and copy. Do not copy Riot Games assets, Valorant agent names or logos, ability icons, or fonts, and do not use anime characters, screenshots, or studio logos. Take the structure and mood only.

## Never
No emojis. No more than one theme gimmick competing in a viewport. No hiding contact or projects behind the intro. No blocking intro without a skip.
