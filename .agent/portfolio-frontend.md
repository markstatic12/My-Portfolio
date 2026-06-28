\# portfolio-frontend.md



\# Frontend Engineering Guidelines



> \*\*Purpose\*\*

>

> This document serves as the single source of truth for the frontend architecture, UI design system, coding standards, and implementation guidelines of this portfolio.

>

> Every AI agent, developer, or contributor \*\*must read this document before making any changes\*\* to ensure consistency across the project.

>

> \*\*Priority Order\*\*

>

> 1. portfolio-frontend.md

> 2. Existing Codebase

> 3. Component Library

> 4. User Instructions



\---



\# Design Philosophy



This portfolio is not a template.



It should feel like a \*\*premium software product\*\* built by a frontend engineer.



The visual language should communicate:



\* professionalism

\* confidence

\* technical excellence

\* clean engineering

\* modern UI craftsmanship



Everything should feel intentional.



Never add visual elements without purpose.



\---



\# Core Design Principles



\## 1. Simplicity over Decoration



Avoid unnecessary decorations.



Every visual element should improve:



\* hierarchy

\* usability

\* readability

\* interaction



Never add random gradients or glowing effects simply because they look cool.



\---



\## 2. Premium Dark Theme



The website should maintain a premium dark appearance.



Backgrounds should never be pure black.



Use layered surfaces.



Example hierarchy:



Background



```

\#0A0A0A

```



Surface



```

\#111111

```



Elevated Surface



```

\#161616

```



Cards should slightly separate from the page using:



\* thin borders

\* subtle shadows

\* soft glows



\---



\## 3. Orange Accent Rule



Orange is the identity color.



Orange is \*\*reserved only for important actions.\*\*



Use orange for:



\* active navigation

\* CTA buttons

\* highlights

\* icons

\* statistics

\* links

\* progress

\* hover accents



Never flood the interface with orange.



Orange should represent emphasis.



\---



\# Color System



Background



```

\#0A0A0A

```



Surface



```

\#111111

```



Surface Elevated



```

\#161616

```



Primary Orange



```

\#FF8A00

```



Secondary Orange



```

\#FF6B00

```



Accent Gold



```

\#FFB84D

```



Primary Text



```

\#FFFFFF

```



Secondary Text



```

\#A5A5A5

```



Muted Text



```

\#7A7A7A

```



Border



```

rgba(255,255,255,.08)

```



Glow



```

rgba(255,138,0,.18)

```



\---



\# Typography



Primary Font



```

Space Grotesk

```



Secondary



```

Inter

```



Typography hierarchy



Hero



72px



Section Title



48px



Card Title



24px



Body



16px



Small



14px



Use generous line height.



Never let paragraphs exceed approximately 70 characters per line.



\---



\# Spacing System



Use an 8-point grid.



Allowed spacing:



```

4

8

12

16

20

24

32

40

48

64

80

96

128

```



Avoid arbitrary values.



\---



\# Border Radius



Buttons



```

14px

```



Cards



```

24px

```



Images



```

20px

```



Inputs



```

14px

```



\---



\# Shadows



Soft Shadow



```

0 8px 30px rgba(0,0,0,.35)

```



Orange Glow



```

0 0 40px rgba(255,138,0,.18)

```



Large Glow



```

0 0 120px rgba(255,138,0,.12)

```



Avoid heavy shadows.



\---



\# Component Guidelines



\## Buttons



Primary



\* Orange Gradient

\* White text

\* Hover lift

\* Glow



Secondary



\* Transparent

\* Thin border

\* Blur

\* Orange on hover



Buttons should always have:



\* smooth transitions

\* cursor pointer

\* focus state

\* accessible contrast



\---



\## Cards



Cards should use:



\* rounded corners

\* subtle borders

\* soft shadows

\* glass appearance



Hover effect:



\* lift

\* glow

\* slight scale

\* smoother shadow



Never use excessive borders.



\---



\## Icons



Use only:



\* Lucide React



Outlined icons only.



Maintain consistent size.



Orange icons only for emphasis.



\---



\## Animations



Animations should improve user experience.



Preferred library



Framer Motion



Allowed animations



\* fade

\* slide

\* blur reveal

\* scale

\* hover lift

\* stagger

\* parallax

\* animated counters

\* glowing borders

\* floating particles



Avoid



\* bounce

\* spinning elements

\* exaggerated elastic animations

\* distracting effects



Animations should be subtle.



\---



\# Layout Rules



Maximum width



```

1280px

```



Section spacing



```

96px–128px

```



Cards should align to the grid.



Whitespace is preferred over crowding.



\---



\# Responsive Rules



Desktop First



Breakpoints



```

sm

md

lg

xl

2xl

```



Hero stacks vertically on tablets.



Navigation becomes mobile menu.



Cards collapse into grids naturally.



No horizontal scrolling.



\---



\# Project Cards



Every project card should include:



\* preview image

\* title

\* short description

\* technologies

\* GitHub link

\* Live Demo



Hover



\* image zoom

\* orange glow

\* elevated card



\---



\# Code Architecture



Always follow:



Feature-based organization



Example



/components



```

hero/

projects/

skills/

contact/

layout/

ui/

```



Keep components under 200 lines whenever possible.



Extract reusable logic into hooks.



Never duplicate UI.



\---



\# Tailwind Rules



Prefer utility classes.



Extract repeated styles into reusable components.



Avoid inline styles.



Prefer CSS variables for colors.



\---



\# Accessibility



Every interactive element must have:



\* keyboard support

\* focus state

\* aria-label

\* sufficient contrast



Semantic HTML is mandatory.



\---



\# Performance



Images



\* optimized

\* lazy loaded



Animations



\* GPU accelerated

\* avoid layout shifts



Use dynamic imports where appropriate.



Keep Lighthouse scores high.



\---



\# Before Every Change



Ask yourself:



\* Does this follow the design language?

\* Is spacing consistent?

\* Is typography consistent?

\* Does this improve usability?

\* Does it feel premium?

\* Is it reusable?

\* Does it maintain accessibility?

\* Does it match the existing components?



If the answer is no, redesign before implementing.



\---



\# AI Contributor Rules



Whenever modifying this project:



1\. Read FRONTEND\_SKILL.md first.

2\. Reuse existing components before creating new ones.

3\. Maintain the established color palette.

4\. Follow the spacing system.

5\. Follow typography hierarchy.

6\. Preserve the animation language.

7\. Do not introduce new design styles without updating this document.

8\. Prefer composition over duplication.

9\. Keep code clean, modular, and maintainable.

10\. Every addition should feel like it has always belonged in the project.



\---



\# Goal



The finished portfolio should feel like a premium product that showcases engineering excellence, thoughtful design, and attention to detail. Every section should reinforce a cohesive identity rather than feeling like separate templates stitched together.



