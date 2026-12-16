# TASK: Portfolio audit, docs cleanup, style skills, and 3D/animation fix

You are working on my personal portfolio (React + Vite, GSAP, OGL, 3D scene in
frontend/src/scene3d, RobotLaptopScene.jsx, HomeScene.css). My existing agent docs
are in .agents/ (00–05 plus 09-skills-corridor.md) and CLAUDE.md at the root.

Work in phases. STOP at the end of each phase marked ⏸ and wait for my reply.
Never delete my content or images. Work on the current branch and commit after
each phase with a clear message so I can roll back.

## MY VISION (source of truth — follow this over anything in the old docs)
- Overall feel: calm, professional, purposeful, premium. Not generic, not playful.
- Theme: lime accent on near-black. [edit/confirm colors + fonts here]
- Home: a 3D laptop. When I scroll (or click), the camera should smoothly ZOOM INTO
  the laptop screen, and the screen becomes the site interface. This zoom
  interaction was never properly implemented — it's the #1 priority.
- Inside the laptop: I do NOT want to scroll through many shifting screens. I want a
  deluxe, out-of-the-box interface (e.g. an OS-like desktop / windows / app launcher)
  for About, Skills, Projects, Experience, Contact. [describe your idea here]
- Animations: smooth, intentional, eased, never janky. Respect prefers-reduced-motion.
  [list the specific animations that are broken or missing]
- Performance: must stay smooth on a mid-range laptop and usable on mobile
  (mobile can get a simplified version of the 3D).

## PHASE 1 — Audit (read-only) ⏸
1. Map the whole project: folder structure, components, sections, routing, styles,
   the 3D scene code, GSAP/scroll logic, assets, and dependencies.
2. Read every file in .agents/ and CLAUDE.md. List contradictions, outdated info,
   duplicates, and rules that don't match the actual code.
3. Trace exactly how the laptop scene works today: how the model loads, how the
   camera moves, how scroll is wired, and WHY the zoom-in and animations don't work
   as intended. Point to specific files and lines.
4. Run lint and build; report errors and warnings.
5. Give me a short report: what exists, what's broken, what's missing, and a
   proposed plan for phases 3–5. Then ask me up to 8 specific questions about my
   style and the 3D/interior experience that you need answered to do this right.

## PHASE 2 — Fix the docs ⏸
Based on the audit and my answers:
- Rewrite CLAUDE.md and the .agents/ files so they are accurate, non-contradictory,
  and match MY VISION. Merge duplicates, remove outdated rules, keep it concise.
- Show me a summary of what changed in each file.

## PHASE 3 — Create project skills ⏸
Create skills in .claude/skills/<skill-name>/SKILL.md (with YAML frontmatter:
name, description — the description must say WHEN to use the skill). Make them
specific to this portfolio, with concrete values from the code (tokens, easing
curves, durations, camera positions), not generic advice. At minimum:
- portfolio-design-system — colors, type, spacing, components, do/don't list
- portfolio-3d-scene — scene architecture, camera rig, model loading, the zoom-in
  transition, performance budget, mobile fallback
- portfolio-motion — GSAP/scroll conventions, easing + duration scale,
  reduced-motion rules, how to avoid jank
- portfolio-content-voice — tone and how project case studies are written
Each skill should include a short "checklist before finishing" section.
List the skills you made and when each one triggers.

## PHASE 4 — Implement the 3D zoom-in interaction ⏸
Before coding, give me the plan (approach, libraries, files to touch). After I
approve:
- Build the camera zoom from the outside view into the laptop screen, driven by
  scroll and/or click, smooth and reversible, with the screen becoming the
  interactive interface at the end.
- Use the new skills. Keep 60fps as the target; lazy-load heavy assets.
- Run lint + build. Tell me exactly how to test it (npm run dev, what to scroll/click).

## PHASE 5 — Fix the animations and the laptop interior ⏸
- Fix each broken/missing animation from the audit, one at a time, committing each.
- Build the deluxe interior interface per MY VISION (replace the scroll-through
  screens).
- Add prefers-reduced-motion handling and a simplified mobile experience.
- Final: lint + build pass, and give me a checklist of what to verify in the browser.

## Rules
- Ask instead of guessing when something about my taste is unclear.
- Small, reviewable changes. Explain non-obvious decisions in one or two lines.
- Never claim something works visually — tell me what to check in the browser.