export const AUTO_LOCK_MS = 0

export const agentProfile = {
  heading: 'Agent select',
  handle: 'Avezero',
  name: 'Mark Anton Ledesma Camoro',
  roleLine: 'Frontend developer and UI/UX designer, CIT-U',
  portraitUrl: '/images/me-in-black.jpg',
  mapName: 'CIT-U',
  mapSubtitle: 'Cebu City',
  readyLabel: 'Ready',
  promptLabel: 'Choose your agent',
  skipLabel: 'Skip',
}

// TODO: Add an optional passive trait here if a true always-on trait is supplied.
export const abilitySlots = [
  {
    key: 'C',
    group: 'Main abilities',
    name: 'Component Systems',
    domain: 'React & TypeScript',
    icon: 'Blocks',
    description:
      'Typed, reusable frontend components built with React, TypeScript, and Vite.',
  },
  {
    key: 'Q',
    group: 'Main abilities',
    name: 'Interface Craft',
    domain: 'Frontend',
    icon: 'LayoutGrid',
    description:
      'Interfaces, interaction patterns, and polished product surfaces built with React and CSS.',
  },
  {
    key: 'E',
    group: 'Main abilities',
    name: 'Flow Design',
    domain: 'UI/UX',
    icon: 'Workflow',
    description:
      'User-centered flows, wireframes, prototypes, and visual hierarchy shaped in Figma.',
  },
  {
    key: 'X',
    group: 'Ultimate',
    name: 'API Backbone',
    domain: 'Spring Boot',
    icon: 'Server',
    description:
      'Practical REST APIs and full-stack foundations built with Java, Spring Boot, and MySQL.',
  },
]
