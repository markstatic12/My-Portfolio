// Skills, each tied to the projects that used it. usedIn is checked against
// the project stacks in projectsContent.js; leave it empty for tools that
// have no project on the site.
export const toolGroups = [
  {
    id: 'interfaces',
    label: 'Interfaces',
    text: 'Responsive, accessible screens, from components to motion.',
    tools: [
      { name: 'React', usedIn: ['peertayo', 'xor', 'academeet', 'kotori'] },
      { name: 'Next.js', usedIn: ['xor'] },
      { name: 'TypeScript', usedIn: ['xor', 'kotori'] },
      { name: 'JavaScript', usedIn: ['gradenest'] },
      { name: 'Tailwind CSS', usedIn: ['xor', 'academeet'] },
      { name: 'CSS', usedIn: ['gradenest', 'kotori'] },
      { name: 'Vite', usedIn: ['peertayo', 'academeet', 'kotori'] },
    ],
  },
  {
    id: 'design',
    label: 'Design',
    text: 'Flows and wireframes settled before any component is written.',
    tools: [
      { name: 'Figma', usedIn: [] },
      { name: 'Wireframing', usedIn: [] },
      { name: 'Prototyping', usedIn: [] },
    ],
  },
  {
    id: 'behind',
    label: 'Behind the screen',
    text: 'APIs and databases that connect the interface to real data.',
    tools: [
      { name: 'Spring Boot', usedIn: ['peertayo', 'academeet'] },
      { name: 'Java', usedIn: [] },
      { name: 'Django', usedIn: ['gradenest'] },
      { name: 'Python', usedIn: ['gradenest'] },
      { name: 'PostgreSQL', usedIn: ['peertayo', 'academeet', 'gradenest'] },
      { name: 'Supabase', usedIn: ['xor', 'kotori'] },
      { name: 'MySQL', usedIn: [] },
    ],
  },
  {
    id: 'connected',
    label: 'Phone, AI and APIs',
    text: 'Work that reaches past the browser.',
    tools: [
      { name: 'Kotlin', usedIn: ['peertayo'] },
      { name: 'Google Gemini', usedIn: ['xor'] },
      { name: 'Meta Graph API', usedIn: ['dasigconnect'] },
    ],
  },
]
