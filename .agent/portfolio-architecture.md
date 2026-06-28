# portfolio-architecture.md

# Frontend Code Architecture Guidelines

> **Purpose**
>
> This document defines the required folder structure, component architecture, naming conventions, and code quality standards for this portfolio project.
>
> Every AI agent or developer must read this file before generating, editing, or refactoring code.

---

# Architecture Priorities

The codebase must be:

1. Clean
2. Scalable
3. Component-based
4. Easy to maintain
5. Easy to read
6. Consistent
7. Professional

Do not generate messy single-file pages.

Do not place all sections inside one huge component.

Do not duplicate repeated UI.

---

# Tech Stack

Use:

* Next.js App Router
* React
* TypeScript
* Tailwind CSS
* Framer Motion
* Lucide React
* shadcn/ui when useful

---

# Required Folder Structure

```txt
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── metadata.ts
│
├── components/
│   ├── layout/
│   │   ├── navbar.tsx
│   │   ├── footer.tsx
│   │   └── mobile-menu.tsx
│   │
│   ├── sections/
│   │   ├── hero/
│   │   │   ├── hero-section.tsx
│   │   │   ├── hero-content.tsx
│   │   │   ├── hero-profile-card.tsx
│   │   │   └── hero-stats.tsx
│   │   │
│   │   ├── about/
│   │   │   ├── about-section.tsx
│   │   │   └── about-card.tsx
│   │   │
│   │   ├── skills/
│   │   │   ├── skills-section.tsx
│   │   │   ├── skill-category.tsx
│   │   │   └── skill-chip.tsx
│   │   │
│   │   ├── projects/
│   │   │   ├── projects-section.tsx
│   │   │   ├── project-card.tsx
│   │   │   └── project-grid.tsx
│   │   │
│   │   ├── experience/
│   │   │   ├── experience-section.tsx
│   │   │   └── timeline-item.tsx
│   │   │
│   │   ├── goals/
│   │   │   └── goals-section.tsx
│   │   │
│   │   └── contact/
│   │       ├── contact-section.tsx
│   │       ├── contact-form.tsx
│   │       └── contact-info.tsx
│   │
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── section-heading.tsx
│   │   ├── container.tsx
│   │   ├── glow-card.tsx
│   │   └── animated-wrapper.tsx
│   │
│   └── effects/
│       ├── background-glow.tsx
│       ├── particles.tsx
│       └── mouse-glow.tsx
│
├── constants/
│   ├── nav-links.ts
│   ├── site.ts
│   └── routes.ts
│
├── data/
│   ├── projects.ts
│   ├── skills.ts
│   ├── experience.ts
│   ├── stats.ts
│   └── social-links.ts
│
├── hooks/
│   ├── use-scroll-active.ts
│   ├── use-mounted.ts
│   └── use-media-query.ts
│
├── lib/
│   ├── utils.ts
│   ├── animations.ts
│   └── validations.ts
│
├── types/
│   ├── project.ts
│   ├── skill.ts
│   ├── experience.ts
│   └── index.ts
│
└── assets/
    ├── images/
    └── icons/
```

---

# Main Page Rule

`src/app/page.tsx` must stay clean.

It should only compose sections.

Example:

```tsx
import { HeroSection } from "@/components/sections/hero/hero-section";
import { AboutSection } from "@/components/sections/about/about-section";
import { SkillsSection } from "@/components/sections/skills/skills-section";
import { ProjectsSection } from "@/components/sections/projects/projects-section";
import { ExperienceSection } from "@/components/sections/experience/experience-section";
import { ContactSection } from "@/components/sections/contact/contact-section";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <ContactSection />
    </main>
  );
}
```

Never put section logic directly inside `page.tsx`.

---

# Component Rules

Each component must have one clear responsibility.

Good:

```txt
project-card.tsx
skill-chip.tsx
hero-profile-card.tsx
timeline-item.tsx
```

Bad:

```txt
everything.tsx
homepage.tsx
all-sections.tsx
big-component.tsx
```

Components should be:

* small
* readable
* reusable
* typed
* composable

Avoid components over 200 lines.

Split large components immediately.

---

# Naming Conventions

Use kebab-case for files.

Good:

```txt
project-card.tsx
hero-section.tsx
contact-form.tsx
```

Use PascalCase for React components.

Good:

```tsx
export function ProjectCard() {}
export function HeroSection() {}
```

Use camelCase for variables and functions.

Good:

```tsx
const featuredProjects = [];
const handleSubmit = () => {};
```

---

# Import Rules

Use absolute imports with `@/`.

Good:

```tsx
import { Button } from "@/components/ui/button";
import { projects } from "@/data/projects";
```

Bad:

```tsx
import { Button } from "../../../ui/button";
```

---

# Data Separation Rule

Static content must live inside `/data`.

Do not hardcode large arrays inside components.

Good:

```tsx
import { projects } from "@/data/projects";
```

Bad:

```tsx
const projects = [
  ...
];
```

Use `/data` for:

* projects
* skills
* experience
* stats
* social links
* navigation links

---

# TypeScript Rules

Every data model must have a type.

Example:

```tsx
export type Project = {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
};
```

Avoid `any`.

Use explicit props types.

Example:

```tsx
type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  return <article>{project.title}</article>;
}
```

---

# UI Component Rules

Reusable UI should be stored in:

```txt
src/components/ui/
```

Examples:

```txt
button.tsx
card.tsx
badge.tsx
container.tsx
section-heading.tsx
glow-card.tsx
```

Do not create duplicate buttons or cards inside sections.

Use shared UI components.

---

# Section Component Rules

Section components belong in:

```txt
src/components/sections/
```

Each section should expose one main file.

Example:

```txt
hero-section.tsx
about-section.tsx
projects-section.tsx
```

Each section can have smaller private components inside its folder.

Example:

```txt
hero-content.tsx
hero-profile-card.tsx
hero-stats.tsx
```

---

# Styling Rules

Use Tailwind CSS.

Use `cn()` utility for conditional classes.

Example:

```tsx
import { cn } from "@/lib/utils";

<div className={cn("rounded-2xl border", isActive && "border-orange-500")} />
```

Do not use random inline styles unless absolutely necessary.

Repeated style patterns should become reusable components.

---

# Animation Rules

Shared animation variants belong in:

```txt
src/lib/animations.ts
```

Example:

```tsx
export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};
```

Use Framer Motion consistently.

Do not define random animation variants in every component unless unique.

---

# Forms

Forms should use:

* React Hook Form
* Zod
* clear validation messages
* accessible labels
* proper input types

Validation schemas belong in:

```txt
src/lib/validations.ts
```

---

# Accessibility Rules

Every component must support accessibility.

Required:

* semantic HTML
* proper heading order
* aria-labels where needed
* keyboard navigation
* visible focus states
* button elements for actions
* anchor elements for navigation

Never use clickable `div`s.

---

# Performance Rules

Images must use Next.js `Image` whenever possible.

Large visual effects must be optimized.

Avoid unnecessary client components.

Use `"use client"` only when needed.

Server components should be preferred by default.

---

# Client Component Rule

Only add `"use client"` for:

* state
* effects
* event listeners
* Framer Motion
* browser APIs
* forms

Do not mark every component as client-side.

---

# Constants Rule

Site-wide values belong in:

```txt
src/constants/
```

Examples:

```tsx
export const SITE_CONFIG = {
  name: "Mark Anton Ledesma Camoro",
  title: "Frontend Developer",
  location: "Cebu, Philippines",
};
```

---

# Code Quality Checklist

Before submitting code, verify:

* page.tsx is clean
* components are split properly
* no repeated UI patterns
* no hardcoded large data arrays inside components
* all props are typed
* no `any`
* no unused imports
* no broken responsive layouts
* no missing alt text
* no inaccessible buttons
* no excessive `"use client"`
* no inline styling abuse
* no inconsistent spacing

---

# AI Generation Rules

When generating new code:

1. Read `FRONTEND_SKILL.md`.
2. Read `ARCHITECTURE.md`.
3. Respect the existing folder structure.
4. Create folders before files when needed.
5. Generate small components.
6. Use reusable UI components.
7. Store static data in `/data`.
8. Store shared types in `/types`.
9. Store reusable animations in `/lib/animations.ts`.
10. Keep `page.tsx` simple.
11. Do not overwrite unrelated files.
12. Do not introduce new libraries without explaining why.
13. Do not create duplicate components.
14. Do not leave TODO placeholders unless requested.
15. Ensure all generated code is production-quality.

---

# Forbidden Patterns

Do not generate:

```txt
components/HomePage.tsx
components/Portfolio.tsx
components/AllSections.tsx
components/Everything.tsx
```

Do not put all content in one file.

Do not hardcode every project inside JSX.

Do not use inconsistent naming.

Do not use `any`.

Do not create duplicate button/card styles.

Do not ignore responsiveness.

Do not ignore accessibility.

---

# Final Goal

The architecture should feel like it belongs to a professional frontend engineer.

The codebase must be easy to extend, easy to refactor, and easy for both humans and AI agents to understand.
