---
name: portfolio-content-copy
description: Copy and content rules for the portfolio: voice, section content, project case studies, imagery, and placeholders. Use whenever text, images, or project data are written or changed.
---

# Content and copy

## Voice
Plain, specific, confident, first person where natural. Sentence case. Active verbs. State what was built and what it did, not adjectives about the author. No emojis, no filler ("passionate", "results-driven"), no unexplained jargon, no all-caps shouting outside the small card labels defined in the design system.

## Identity
- Name on the site: Mark Anton Ledesma Camoro (short form Avzeroo where informal).
- Role: 4th-year IT student, Cebu Institute of Technology - University. Focus: frontend development and UI/UX design.
- Current headline unless the owner changes it: "Frontend systems and UI/UX built from wireframe to Spring Boot API."
- Cover lockup: a small bold word plus a light italic word describing the role, the giant word "Portfolio", and a year pill (2026).

## Sections and what each must answer
- Opening (not a section, not in the nav): the scripted Avzeroo screen. It hands over to Home.
- Home (the main dashboard, section 01): the owner's full name, Mark Anton Ledesma Camoro, as the display heading (gradient-fill grotesk, same treatment as the wordmark, wrapping onto two lines is fine), the small lockup "Frontend developer", and the portrait inside the SelectionFrame with the small GlassTile tool stack beside it (annotated by the OvalNote "Figma to production"). Optional single muted line under the name: the chosen headline ("Frontend systems and UI/UX built from wireframe to Spring Boot API."). Nothing else: no card, no paragraph, no buttons except what the nav already provides.
- About (section 02): the About me GlassCard with the two short paragraphs. Balance the layout with a short facts column built only from facts already stated: School (4th-year IT, Cebu Institute of Technology - University, Cebu City), Focus (frontend development and UI/UX design), Path (Java game logic, Kotlin mobile flows, then React, Vite, Spring Boot), Looking for (frontend or UI/UX internship). Do not repeat the portrait and do not invent facts.
- Skills: grouped by what they let the visitor do (interface craft, flow design, component systems, API backbone), not a logo wall. Tool icons live in the ToolStack.
- Projects: the proof. 3 to 5 projects, each with problem, role, stack, result, and a link or repo. This is the most important section.
- Experience: only real roles, internships, and certifications, with dates.
- Contact: email, GitHub, LinkedIn, and one primary button. No contact form unless it actually sends.

## Project case study template
Title and one-line summary; role and timeframe; the problem; key decisions (2 to 4, with the reason for each); stack; outcome (a real number only if it exists); links; 3 to 6 images with alt text that describe what the screen shows.

## Imagery
- Portrait: remove any editing-app watermark (the current photo shows a "SnapEdit" mark at the bottom left; re-export it clean or crop it out). High-contrast black and white, shoulders up, light from one side, dark clothing, background that melts into `--bg`.
- Project images: real screenshots, cropped consistently, shown in a device frame or plain rounded rectangle, desaturated until hover or open.
- Every image has meaningful alt text; decorative images use empty alt.

## Placeholders
If content is missing, render a visible but tasteful placeholder component labeled "Content needed: <what>" and list it in the progress report. Never invent projects, metrics, quotes, or dates.

## Microcopy
- Buttons say what happens: "View project", "Send email", "Download resume".
- The same action keeps the same name everywhere.
- Errors say what went wrong and how to fix it. Empty states say what to do next.
