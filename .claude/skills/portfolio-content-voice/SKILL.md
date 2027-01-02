---
name: portfolio-content-voice
description: Use when writing or editing any visible text in this portfolio — headings, body copy, labels, button text, aria-labels, alt text, or placeholder copy. Also use when reviewing project case study content.
---

# Portfolio content and voice

## When to use this skill
Before writing any string that will appear in the browser. Also use to review whether content violates the "real content only" rule.

## Identity
- **Full name:** Mark Anton Ledesma Camoro (use in formal contexts)
- **Name on the page:** "Mark Anton" in the hero, "Mark Anton Camoro" in the header
- **Role:** 4th-year IT student, Cebu Institute of Technology - University, Cebu City
- **Focus:** frontend development and UI/UX design
- **Hero line:** "I take interfaces from wireframe to live site"
- **Hero button:** counts the projects: "See six live projects"

## Voice rules
- Plain, specific, confident, first person where natural.
- Sentence case everywhere, with no uppercase labels.
- Active verbs. State what was built and what it did.
- No adjectives about the author ("passionate", "results-driven", "creative").
- No unexplained jargon.
- No emojis, ever.

## Section content rules

**Hero:** The name, one line about the work, role and availability, one button, and the hint that the keyboard works.

**Work:** One stop per project: name, one line under about 12 words (`line` in `light.js`), role and year, "Play with sound" or "Read the case", and the live link. Everything else belongs in the case dialog.

**Case dialog:** Pitch or screenshot, the problem, key decisions with reasons, outcome (real number only if it exists), tools, screens with alt text.

**Skills:** Each tool names the projects that used it. A tool without a project names none; never add one to fill the gap.

**Certificates:** Real ones only, each linked to its proof, with its real date.

**About and contact:** First person, two short paragraphs, real roles and dates, then email, GitHub and other profiles that exist. No contact form unless it actually sends.

## Project case study template
```
Title — one-line summary
Role and timeframe
The problem (what didn't exist or didn't work)
Key decisions:
  1. Decision — reason
  2. Decision — reason
Stack
Outcome (real number, or omit if none)
Links (repo / live / case study)
Images: 3–6 real screenshots, meaningful alt text describing what the screen shows
```

## Real content rule
Never invent projects, metrics, quotes, or dates. If content is missing, mark the entry `placeholder` in `src/data/` so the page leaves it out, and name it in your report to the user.

## Current known gaps
- No LinkedIn link (`profile.contact.linkedin` is `null`).
- DASIGConnect has no pitch video, so its button reads "Read the case".

## Microcopy
- Buttons say what happens: "Play with sound", "Read the case", "Pause motion".
- Same action = same label everywhere.
- Errors say what went wrong and how to fix it.
- Empty states say what to do next.

## Aria and accessibility copy
- Every icon-only button has an `aria-label` that names the action.
- Images have meaningful alt text describing what the screen shows.
- Decorative images use `alt=""`.
- The big name is drawn in 3D, so the hidden `h1` carries the full name. `<Typed>` also gives screen readers the whole sentence.

## Checklist before finishing any content change
- [ ] No invented content (projects, metrics, testimonials, dates)
- [ ] No emojis
- [ ] Sentence case
- [ ] Active voice, specific verbs
- [ ] Missing content is marked `placeholder`, hidden, and reported
- [ ] Alt text written for every non-decorative image
