---
name: portfolio-concept-direction
description: Use for all visual and structural work on the portfolio. Defines the full Valorant-inspired game concept, the screen-to-section map, palette and typography, the match flow intro with voice, and the rules that keep it original, accessible, fast, and skippable. Overrides every palette, concept, and theme-toggle instruction in other skills.
---

# Portfolio Concept Direction (Valorant-inspired game experience)

## Concept
The portfolio is a match flow and a game client for Mark Anton Ledesma Camoro (Avezero), a frontend developer and UI/UX designer. Visitors queue, get a match found moment, pick the agent (me), then explore the client. It must remain a clear, fast portfolio: role, projects, and contact reachable within seconds.

## Originality and legal (non-negotiable)
Never use Riot Games assets: logos, fonts, icons, agent art or names, ability icons, map names, voice lines, or sound effects. Recreate structure and mood with original shapes, icons, copy, and audio. Footer note: "Fan-inspired design. Not affiliated with Riot Games."

## Flow (automatic, no gate)
The sequence starts the instant the page loads. There is no lobby, no queue button, and no required click.
1. 0.0 to 2.0 s: Match found screen on the top-down CIT-U schematic map with angular wipe and voice attempt. No strobing.
2. 2.0 s+: Five-card Agent/Profile select over the dimmed/blurred schematic map (four mystery silhouettes flanking the center owner card) with the Skills dock below (Main abilities: C, Q, E; Ultimate: X). Cards drop in staggered from outside-in.
3. Select to enter: Clicking/activating the center card triggers lock-in (cream edge sweep + lock-in sound), transitions the card into the hero portrait, and runs the hero entrance. `AUTO_LOCK_MS = 0` by default (manual selection).
A visible Skip control and Escape jump to the end state. Returning visitors within 7 days get a 1-second entrance only. A Replay control lives in Settings.

Zero-delay rules: the first frame of the overlay is static HTML and CSS in index.html so it shows before the JavaScript bundle loads. Preload the portrait and the voice file. The real page content stays in the DOM beneath the overlay (inert and hidden from assistive tech while it is open), so loading and SEO are unaffected.

## Audio (best effort, never required)
- The voice is an original recording or licensed text-to-speech, under 100 KB, in two formats. Never Riot audio.
- Attempt playback at the start. If the browser blocks it, show a small, clearly labeled "Click for sound" chip. Play the voice on the first click, tap, or key press only if the Match found moment is still within the sequence. Never play audio outside the sequence, and never assume scroll is a gesture.
- Visuals and meaning never depend on audio. "Match found" is always visible as text and announced politely to screen readers.
- A mute control is available during the sequence and in Settings, remembered in localStorage. Moderate default volume. Handle blocked audio, missing devices, and load failures silently.

## Screen map
Hero is the Play tab. About is the player card and career. Skills is the Armory (loadout filtering Projects). Projects is Match history: each project is a match recap (result label, role, stack, key decisions) with a Recon scan, the Blueprint Lens re-skinned as a reveal of the structure beneath the UI. Experience is Act progress. Goals is Contracts. Contact is Party invite. Settings holds the crosshair editor, audio, and motion.

## Palette tokens (code is source of truth)
--bg #0F1923, --panel #17212B, --line cream at 14 percent, --text #ECE8E1, --muted #9BA7B2, --signal #FF4655, --cool #3FD1C4, --recon #ECE8E1.
Dark only. Remove the light theme and replace the Theme button with Settings.
Contrast: --signal fills carry dark navy text, never white. Small text is --text or --muted. Red is for action, match found, and the single active target per screen. Distribution: about 85 percent neutrals, 10 percent --text emphasis, 5 percent --signal and --cool combined.

## Typography
Condensed uppercase display type is part of the identity for headings and short game labels only. Use open-licensed fonts (for example Barlow Condensed for display and Barlow for body), self-hosted woff2 with a fallback stack. Body copy stays sentence case, under 75 characters per line. Limit letter-spacing on display text, and never use tracked-out all-caps for body or long labels.

## Shape and motion
Angular clip-path corners and thin outlines instead of rounded cards. Wipes, slides, and masks, no strobing or flicker (nothing flashes more than 3 times per second). Motion runs only on the focal element. Use the motion tokens and respect prefers-reduced-motion and the Settings motion control.

## Focus rules
One focal point per viewport. Dim non-active siblings to about 50 percent when one is active. Texture (grid, diagonal lines) stays at 6 to 10 percent opacity behind content.

## Budgets and fallbacks
Themed JavaScript under 150 KB compressed. 60 fps on a mid-range phone. Touch: no custom cursor, lens by press and drag with tap toggle. Without JavaScript the content and contact details remain readable. Everything operable by keyboard with visible focus.

## Never
No emojis. No Riot assets. No audio before a user gesture. No blocking sequence without a skip. No white text on --signal fills. No hiding contact or projects behind the intro.
