---
name: portfolio-project-showcase
description: Use when adding projects, images, device mockups, videos, and case study content to the portfolio. Covers the content model, image production and optimization, and how to write about the work.
---

# Project Showcase

## Content model (one entry per project)
- title: plain name of the project
- summary: one sentence, what it is and who it is for
- role: what the owner did specifically
- timeframe and team size
- stack: technologies actually used
- links: live site, repository, prototype (only those that exist)
- hero: the single best image or demo
- artifacts: wireframes, user flows, component sheets, before and after, diagrams
- decisions: 2 to 3 decisions with reasoning
- outcome: what shipped, what was learned, any real measurement

Store entries as structured data (MDX or JSON) so pages are generated from one source.

## Image direction
- Use real screenshots and real artifacts. No stock photos, no generic laptop mockups.
- Choose one device frame style and use it everywhere. Match corner radius, bezel, and shadow.
- One hero image per project that can be understood at thumbnail size.
- Show process: at least one wireframe or flow image per case study.
- Consistent aspect ratios per image role (hero 16:10, detail 4:3, mobile 9:19.5).

## Image production and performance
- Export AVIF with WebP fallback. Provide srcset and sizes.
- Always set width and height (or aspect-ratio) to prevent layout shift.
- Lazy-load below the fold. Preload only the hero image of the current page.
- Descriptive alt text stating what the image shows and why it matters. Decorative images use empty alt.
- Short demo videos: muted, looped, under 3 MB, webm and mp4, with a poster image and no autoplay when reduced motion is on.

## Presentation
- Each project card communicates: image, name, one-line summary, and what the visitor will get by opening it.
- Vary layout between projects only when the content justifies it. Do not force identical cards if projects differ in nature.
- The featured project should use the signature interaction fully; others may use a lighter version.

## Writing
- Specific over clever: "Redesigned the submission flow to reduce steps from six to three" beats "Crafted seamless experiences."
- Active voice, plain verbs, sentence case.
- No lorem ipsum and no invented metrics. If content is missing, insert a clearly marked TODO slot and ask the owner.
- No emojis.
