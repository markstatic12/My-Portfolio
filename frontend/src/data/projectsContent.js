export const projects = [
  {
    id: 'portfolio-architecture',
    title: 'Portfolio Architecture & Design System',
    summary:
      'Personal web portfolio built to present frontend architecture, design tokens, and case studies with keyboard and reduced-motion support.',
    role: 'Frontend developer and UI/UX designer',
    timeframe: '2026',
    stack: ['React', 'Vite', 'Plain CSS', 'Framer Motion', 'Geist'],
    problem:
      'Needed a fast, distraction-free portfolio where recruiters can identify role, craft, and project proof within five seconds without bloated effects.',
    decisions: [
      {
        title: 'Single CSS custom-property token file',
        reason:
          'Centralized all colors, radii, spacing, and motion timings in tokens.css so every component stays consistent without hardcoded values.',
      },
      {
        title: 'Navigation-first section switching',
        reason:
          'Full-viewport sections switched from the nav keep focus predictable and prevent long decorative scroll fatigue.',
      },
      {
        title: 'Reduced-motion and keyboard-first interactions',
        reason:
          'Every framer-motion entrance checks useReducedMotion() and every interactive control preserves visible focus rings.',
      },
    ],
    outcome:
      'Delivered a modular React + Vite design system with strict token discipline, semantic landmarks, and zero layout shift.',
    links: {
      live: null,
      repo: null,
    },
    images: [
      {
        src: '/images/me-in-black.jpg',
        alt: 'Portrait asset integrated in the portfolio About section',
      },
    ],
  },
]
