---
name: portfolio-motion
description: Use when adding, editing, or reviewing any animation, transition, or scroll behavior in this portfolio. Covers the opening, the camera move, the tile wall, and reduced-motion rules.
---

# Motion and interaction

Motion is the keyboard working. Scroll position drives it; the visitor can stop anywhere and go back.

| What | Driven by |
| --- | --- |
| Opening: a line of light parts, a dive over the city, keys fall into place, the name is typed | time, about 3 seconds, once; scrolling hurries it |
| Camera, city, key poses, letters, tiles, certificates | `frame.y` (damped scroll) |
| Key presses and light rings | real typing, taps, text typing itself, the opening, a wall locking |
| Headlines (`Typed`) | typed at a steady pace when their block is on, deleted when it leaves; the sentence in `Lines` is typed by scrolling |
| Far links | the shutters close, the page jumps, they open again |
| Near links | one glide (`glideTo`) |
| Words and details of a section (`.follow`) | a class from scroll position, then CSS |
| Case dialog | a click |

## Rules
- Lenis only smooths the steps of a mouse wheel. The position stays native: never snap, hijack, or nest scroll containers.
- Type headlines and single lines only, never paragraphs. Every letter keeps its place from the start, the cursor stops blinking after a few seconds, and screen readers get the sentence whole.
- `.is-on` shows every `.follow` inside it. Put `data-type` on the smallest element that needs it.
- Key sounds are off until the visitor turns them on.
- Anything driven by scroll must look right at every position and in both directions.
- The pitch on the wall is muted. Sound only after a click, in the case.
- The pause button in the header stops everything that moves by itself, including the pitch.
- `prefers-reduced-motion` gets the `flat` page: nothing moves, everything is there.
- Keyboard focus never waits for an entrance, and brings its scene with it (`jump`). A block that leaves lets go of it (`letGo`), so no button stays behind over the next block.
- Light pulses stay slow. Nothing may flash more than three times a second.
