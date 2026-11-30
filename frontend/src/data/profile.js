export const SECTIONS = [
  { id: 'home', num: '01', label: 'Home' },
  { id: 'about', num: '02', label: 'About' },
  { id: 'skills', num: '03', label: 'Skills' },
  { id: 'projects', num: '04', label: 'Projects' },
  { id: 'experience', num: '05', label: 'Experience' },
  { id: 'contact', num: '06', label: 'Contact' },
]

export const profile = {
  fullName: 'Mark Anton Ledesma Camoro',
  shortName: 'Avzeroo',
  initials: 'MC',
  roleBold: 'Frontend',
  roleItalic: 'developer',
  location: 'Cebu Institute of Technology - University',
  city: 'Cebu City',
  year: '2026',
  headline: 'Frontend systems and UI/UX built from wireframe to Spring Boot API.',
  ctaLabel: 'View projects',
  portrait: {
    src: '/images/me-in-black.jpg',
    alt: 'Monochrome portrait of Mark Anton Ledesma Camoro looking forward in dark clothing',
    width: 1538,
    height: 2047,
  },
  aboutParagraphs: [
    'I am a 4th-year IT student at Cebu Institute of Technology - University focused on frontend development and UI/UX design. My work started with Java game logic and Kotlin mobile flows before moving into React, Vite, and Spring Boot web applications.',
    'I design and build interfaces where every element has a clear job, and I am looking for a frontend or UI/UX internship where I can ship accessible product work from Figma to production.',
  ],
  aboutFacts: [
    { label: 'University', value: 'Cebu Institute of Technology - University' },
    { label: 'Location', value: 'Cebu City' },
    { label: 'Year', value: '4th-year IT student' },
    { label: 'Focus', value: 'Frontend development and UI/UX design' },
    { label: 'Stack', value: 'Java, Kotlin, React, Vite, Spring Boot' },
    { label: 'Availability', value: 'Open for internship' },
  ],
  capabilityGroups: [
    {
      id: 'interface-craft',
      label: 'Interface craft',
      description: 'Accessible, responsive layouts and polished UI surfaces built with React and plain CSS tokens.',
      tools: ['React', 'CSS Tokens', 'Vite'],
    },
    {
      id: 'flow-design',
      label: 'Flow design',
      description: 'User flows, wireframes, and interactive prototypes structured before writing component code.',
      tools: ['Figma', 'Wireframing', 'Prototyping'],
    },
    {
      id: 'component-systems',
      label: 'Component systems',
      description: 'Reusable, typed UI primitives with consistent spacing, keyboard support, and motion rules.',
      tools: ['TypeScript', 'Framer Motion', 'Lucide React'],
    },
    {
      id: 'api-backbone',
      label: 'API backbone',
      description: 'Practical REST endpoints and relational schemas connecting frontend state to real data.',
      tools: ['Spring Boot', 'Java', 'MySQL'],
    },
  ],
  toolStack: [
    { id: 'figma', name: 'Figma', color: '#A259FF', short: 'Fg' },
    { id: 'react', name: 'React', color: '#61DAFB', short: 'Re' },
    { id: 'ts', name: 'TypeScript', color: '#3178C6', short: 'TS' },
    { id: 'vite', name: 'Vite', color: '#646CFF', short: 'Vi' },
    { id: 'spring', name: 'Spring Boot', color: '#6DB33F', short: 'SB' },
  ],
  experienceNote:
    'Coursework spans Java foundations, Kotlin mobile UI exploration, and full-stack web applications with React, Vite, and Spring Boot.',
  contact: {
    email: null,
    github: null,
    linkedin: null,
    availability: 'Open for frontend and UI/UX internship roles.',
  },
}
