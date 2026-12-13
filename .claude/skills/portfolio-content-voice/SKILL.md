---
name: portfolio-content-voice
description: Use when writing or editing any visible text in this portfolio — headings, body copy, labels, button text, aria-labels, alt text, or placeholder copy. Also use when reviewing project case study content.
---

# Portfolio content and voice

## When to use this skill
Before writing any string that will appear in the browser. Also use to review whether content violates the "real content only" rule.

## Identity
- **Full name:** Mark Anton Ledesma Camoro (use in formal contexts)
- **Short name:** Avzeroo (use in informal, brand, and cover contexts)
- **Role:** 4th-year IT student, Cebu Institute of Technology - University, Cebu City
- **Focus:** frontend development and UI/UX design
- **Current headline:** "Frontend systems and UI/UX built from wireframe to Spring Boot API."
- **CTA:** "View projects"

## Voice rules
- Plain, specific, confident, first person where natural.
- Sentence case everywhere (except the small card labels defined in the design system: uppercase, 11px, bold).
- Active verbs. State what was built and what it did.
- No adjectives about the author ("passionate", "results-driven", "creative").
- No unexplained jargon.
- No emojis, ever.
- No all-caps outside the small card labels.

## Section content rules

**Cover (before entering):** Wordmark "Avzeroo", lockup "Frontend developer", year pill "2026". Nothing else.

**Home (section 01):** Full name as display heading, small lockup, the headline, one CTA. No paragraph of introduction here. The portrait and tool stack are visual only.

**About (section 02):** Two short paragraphs from `profile.aboutParagraphs`. Facts column uses only facts already stated in profile data: school, city, year, focus, stack, availability. Do not repeat the portrait here.

**Skills (section 03):** Grouped by what they let the visitor accomplish (interface craft, flow design, component systems, API backbone), not a logo wall. Tool icons live in GlassTiles.

**Projects (section 04):** 3–5 real projects. Each needs: title, one-line summary, role, timeframe, the problem, 2–4 key decisions with reasons, stack, outcome (real number only if it exists), links, 3–6 images with meaningful alt text.

**Experience (section 05):** Real roles, internships, certifications only, with real dates.

**Contact (section 06):** Email, GitHub, LinkedIn, one primary button ("Send email" / "View GitHub" / "Connect on LinkedIn"). No contact form unless it actually sends.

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
If content is missing, render a visible placeholder component: `<ContentNeeded label="Projects: title, role, stack, outcome" />`. Never invent projects, metrics, quotes, or dates. List every placeholder in the progress report.

## Current known gaps (as of audit)
- `profile.contact.email`, `profile.contact.github`, `profile.contact.linkedin` are all `null`.
- Portrait (`/images/me-in-black.jpg`) needs to exist in `frontend/public/images/` and be free of watermarks.
- Projects data in `projectsContent.js` should have real case studies.

## Microcopy
- Buttons say what happens: "View project", "Send email", "Download resume".
- Same action = same label everywhere.
- Errors say what went wrong and how to fix it.
- Empty states say what to do next.

## Aria and accessibility copy
- Every icon-only button has an `aria-label` that names the action.
- Images have meaningful alt text describing what the screen shows.
- Decorative images use `alt=""`.
- The IdentityGlyph is `aria-hidden`; the full word "Avzeroo" is exposed via `aria-label` on the parent.

## Checklist before finishing any content change
- [ ] No invented content (projects, metrics, testimonials, dates)
- [ ] No emojis
- [ ] Sentence case (except small card labels)
- [ ] Active voice, specific verbs
- [ ] All placeholders labeled and listed in the progress report
- [ ] Alt text written for every non-decorative image
