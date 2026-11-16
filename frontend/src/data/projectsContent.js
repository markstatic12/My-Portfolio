/**
 * @typedef {Object} BlueprintAnnotation
 * @property {string} id
 * @property {string} title
 * @property {string} detail
 * @property {number} x - Percentage (0-100) from left
 * @property {number} y - Percentage (0-100) from top
 */

/**
 * @typedef {Object} ProjectEpisode
 * @property {string} id
 * @property {string} episodeLabel
 * @property {string} title
 * @property {string} summary
 * @property {string} role
 * @property {string} timeframe
 * @property {string} teamSize
 * @property {string[]} stack
 * @property {{ live?: string, repo?: string, prototype?: string }} links
 * @property {{ src: string | null, alt: string, aspect: string }} hero
 * @property {string} problem
 * @property {string[]} process
 * @property {{ title: string, reasoning: string }[]} decisions
 * @property {string} outcome
 * @property {string} reflection
 * @property {BlueprintAnnotation[]} annotations
 */

/** @type {ProjectEpisode[]} */
export const projectEpisodes = [
  {
    id: 'episode-01',
    episodeLabel: 'Episode 01',
    title: 'TODO: Project 01 Name',
    summary:
      'TODO: One-line summary stating who this project is for and what it does.',
    role: 'TODO: Your specific role (e.g., Frontend Developer & UI/UX Designer)',
    timeframe: 'TODO: Timeframe',
    teamSize: 'TODO: Team size',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Figma'],
    links: {
      // TODO: Add live, repo, or prototype URLs that actually exist
    },
    hero: {
      src: null, // TODO: Add real 16:10 screenshot path in public/images/projects/
      alt: 'TODO: Descriptive alt text for Project 01 hero screen',
      aspect: '16 / 10',
    },
    problem:
      'TODO: Describe who the product was for and what was broken or missing before your work.',
    process: [
      'TODO: Research and user flow mapping (attach wireframe or flow artifact).',
      'TODO: Component architecture and interactive prototyping.',
      'TODO: Implementation and responsive verification.',
    ],
    decisions: [
      {
        title: 'TODO: Key decision 01',
        reasoning: 'TODO: Explain why you made this design or engineering choice.',
      },
      {
        title: 'TODO: Key decision 02',
        reasoning: 'TODO: Explain the tradeoff and outcome.',
      },
    ],
    outcome:
      'TODO: Describe what shipped, what was observed, and what you learned (real facts only).',
    reflection:
      'TODO: One honest paragraph on what you would change if you built it again.',
    annotations: [
      {
        id: 'ep1-a1',
        title: 'Navigation shell',
        detail: 'TODO: Annotate top bar hierarchy or spacing token choice.',
        x: 24,
        y: 18,
      },
      {
        id: 'ep1-a2',
        title: 'Primary workflow',
        detail: 'TODO: Annotate core interactive surface or state handling.',
        x: 52,
        y: 52,
      },
      {
        id: 'ep1-a3',
        title: 'Tokenized surface',
        detail: 'TODO: Annotate contrast, radius, or component reuse.',
        x: 78,
        y: 74,
      },
    ],
  },
  {
    id: 'episode-02',
    episodeLabel: 'Episode 02',
    title: 'TODO: Project 02 Name',
    summary:
      'TODO: One-line summary stating who this project is for and what it does.',
    role: 'TODO: Your specific role',
    timeframe: 'TODO: Timeframe',
    teamSize: 'TODO: Team size',
    stack: ['Next.js', 'TypeScript', 'Spring Boot', 'MySQL'],
    links: {},
    hero: {
      src: null, // TODO: Add real 16:10 screenshot path
      alt: 'TODO: Descriptive alt text for Project 02 hero screen',
      aspect: '16 / 10',
    },
    problem:
      'TODO: Describe who the product was for and what was broken or missing.',
    process: [
      'TODO: Flow and data contract definition.',
      'TODO: Frontend state and API integration.',
    ],
    decisions: [
      {
        title: 'TODO: Key decision 01',
        reasoning: 'TODO: Explain the engineering or UX reasoning.',
      },
      {
        title: 'TODO: Key decision 02',
        reasoning: 'TODO: Explain the tradeoff.',
      },
    ],
    outcome: 'TODO: What shipped and what was learned (real facts only).',
    reflection: 'TODO: One honest paragraph on what you would change.',
    annotations: [
      {
        id: 'ep2-a1',
        title: 'API contract',
        detail: 'TODO: Annotate how frontend state maps to Spring Boot endpoints.',
        x: 28,
        y: 26,
      },
      {
        id: 'ep2-a2',
        title: 'Data table / list',
        detail: 'TODO: Annotate filtering, empty states, or error handling.',
        x: 64,
        y: 56,
      },
    ],
  },
  {
    id: 'episode-03',
    episodeLabel: 'Episode 03',
    title: 'TODO: Project 03 Name',
    summary:
      'TODO: One-line summary stating who this project is for and what it does.',
    role: 'TODO: Your specific role',
    timeframe: 'TODO: Timeframe',
    teamSize: 'TODO: Team size',
    stack: ['React', 'Vite', 'Figma', 'Java'],
    links: {},
    hero: {
      src: null, // TODO: Add real 16:10 screenshot path
      alt: 'TODO: Descriptive alt text for Project 03 hero screen',
      aspect: '16 / 10',
    },
    problem:
      'TODO: Describe who the product was for and what was broken or missing.',
    process: [
      'TODO: Wireframing and visual hierarchy pass.',
      'TODO: Component build and usability check.',
    ],
    decisions: [
      {
        title: 'TODO: Key decision 01',
        reasoning: 'TODO: Explain the design or engineering reasoning.',
      },
    ],
    outcome: 'TODO: What shipped and what was learned (real facts only).',
    reflection: 'TODO: One honest paragraph on what you would change.',
    annotations: [
      {
        id: 'ep3-a1',
        title: 'Layout grid',
        detail: 'TODO: Annotate responsive breakpoint or grid alignment.',
        x: 34,
        y: 34,
      },
      {
        id: 'ep3-a2',
        title: 'Action bar',
        detail: 'TODO: Annotate primary CTA placement and accessibility.',
        x: 70,
        y: 66,
      },
    ],
  },
]
