---
name: portfolio-ux-architecture
description: Use when planning the structure, navigation, page hierarchy, and case study layout of the portfolio. Covers information architecture, the first 30 seconds, and conversion to contact.
---

# Portfolio UX Architecture

## Principles
- A visitor must understand who this is, what they do, and see proof within 5 seconds of landing.
- The site has one primary action: start a conversation (contact). A secondary action: open a case study.
- Depth over breadth. Show 3 to 5 projects, each with a real case study, instead of many thumbnails.
- Mobile is a first-class layout, not a collapsed desktop.

## Page map
- Home: hero, selected work, approach, contact.
- Project page (one per featured project): full case study.
- About: short, human, specific. Optional if the home page covers it.
- 404: designed, with a path back to work.

## Hero requirements
- Identity line: name, role (frontend developer and UI/UX designer), and one specific claim or demonstration of skill.
- The signature interaction is introduced here or immediately below it, with a visible affordance that tells the visitor it can be used.
- One primary call to action and one secondary. No carousel.
- Hero wireframe starting point (adapt, do not copy blindly):

  +--------------------------------------------------+
  | name / role                         work  contact |
  |                                                  |
  |  Headline stating what you build                 |
  |  one supporting sentence                         |
  |                          [ interactive project ] |
  |  primary action  secondary action                |
  +--------------------------------------------------+

## Navigation
- Maximum 4 items. Sticky and unobtrusive. Current section is indicated.
- Keyboard accessible, with a skip-to-content link.
- Optional: a command palette (Ctrl/Cmd + K) for jumping to projects.

## Case study structure (use only the parts the project has evidence for)
1. Summary: one sentence on what it is, plus role, timeframe, and stack.
2. Problem: who it was for and what was broken or missing.
3. Process: research, flows, wireframes, iterations, with real artifacts as images.
4. Key decisions: 2 to 3 design or engineering decisions and the reasoning.
5. Result: what shipped, what was measured or observed, what was learned.
6. What I would change: one honest paragraph.
Use numbered markers only for the process steps if they are a true sequence.

## Contact
A short form or direct email, response expectation stated plainly, and links to GitHub and LinkedIn. Confirmation text names the action: "Message sent," not "Success."

## Content hierarchy rules
- One idea per section. One heading level jump at a time.
- Write for the visitor: plain verbs, specific nouns, no filler like "passionate" or "crafting experiences."
- Scannability: a recruiter skimming only headings and images should still understand the work.
