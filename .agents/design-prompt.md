# Design Audit Brief

Act as my senior design director and creative technologist. Your job right now is
to ANALYZE, not change code. I want my portfolio to look deluxe and stand out:
3D interactive design, and sections that morph into each other through transitions
instead of feeling like a normal scrolling website.

## How to look
1. Read CLAUDE.md, everything in .agents/, and the Home page code: sections/Home,
   scene3d (including buildRig.js), RobotLaptopScene.jsx, HomeScene.css, and the
   GSAP/scroll logic.
2. Open the running site (http://localhost:5173) with the browser tool. Take
   screenshots at desktop (1440px) and mobile (390px): the first screen, then
   several points as you scroll through the whole Home journey. Base your
   judgment on what you SEE, and back it with the code.

## What to analyze
- First impression (first 5 seconds): does it look premium and memorable, or
  template-like? What would a top design studio do differently?
- Visual design: hierarchy, typography, spacing, color use (lime / near-black),
  lighting, depth, consistency. Name the specific elements that look cheap,
  crowded, flat, or off.
- Flow and UX: how a visitor moves from hero → laptop → sections → contact.
  Where they'd get confused, bored, or lost. Is navigation clear?
- The 3D laptop and hands: model quality, materials, lighting, scale, camera
  framing, the hands rig (pose, clipping, stiffness, how it moves), and how the
  scene sits within the page. List exactly what's broken, with file and line.
- Animation and motion: easing, timing, smoothness, scroll sync, jank or
  stutter, what's missing, what feels cheap. Check the zoom-into-laptop
  interaction specifically: why it doesn't work as intended.
- Transitions: where sections cut abruptly, and where a morph transition (camera
  move, shared-element morph, shape/mask morph, shader dissolve) would make it
  feel seamless.
- Performance and mobile: frame rate concerns, heavy assets, what breaks on small
  screens, reduced-motion support.

## What to deliver
Write the report to .agents/design-audit.md with:
1. A verdict in 3-4 sentences: where it stands vs. "deluxe."
2. Issues grouped as Critical / High / Polish, each with what's wrong, why it
   matters, and the fix (file + approach).
3. A redesign direction: 2-3 concrete creative concepts for the Home experience
   (how the 3D, the laptop zoom, the laptop interior and the morph transitions
   would work together), each with a short storyboard of the scroll/click
   journey, the techniques/libraries, and the effort and performance cost.
   Recommend one.
4. A phased build plan for the recommended concept, ordered so the biggest
   visual wins come first.

Then stop and summarize the top 5 findings for me in the chat. Don't change any
code until I pick a direction.

Constraints: keep my content, my calm/professional/premium taste (not playful),
and my lime-on-near-black theme unless you argue convincingly for a change. Be
blunt and specific. "Improve spacing" isn't useful; "hero title and laptop
compete for focus, so shrink the title to X and move it to Y" is.
