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
 * @property {string} slug
 * @property {'published' | 'draft'} status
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
    slug: 'portfolio-architecture',
    status: 'published',
    episodeLabel: 'Episode 01',
    title: 'Avezero Portfolio Architecture',
    summary:
      'Personal portfolio built for recruiters and hiring managers to inspect frontend craft, design tokens, and interactive architecture.',
    role: 'Frontend Developer and UI/UX Designer',
    timeframe: 'Ongoing refactor',
    teamSize: 'Solo build',
    stack: ['React', 'Vite', 'Framer Motion', 'CSS Tokens', 'Lucide React'],
    links: {},
    hero: {
      src: '/images/me-in-black.jpg',
      alt: 'Portrait card and hero interface used in the Avezero portfolio',
      aspect: '16 / 10',
    },
    problem:
      'The initial build had scattered hardcoded colors, no light-theme token set, delayed hero CTA rendering behind text blur animations, and navigation links pointing to missing sections.',
    process: [
      'Audited every CSS file and component to extract colors, radii, type scale, and motion timings into styles/tokens.css.',
      'Built an accessible MatchFlowOverlay (Profile Found + 5-card Profile Select) with 7-day persistence, Q/E/C/X highlighting, and immediate hero fallback.',
      'Implemented the Recon scan (BlueprintLens) signature interaction with pointer lerp, touch drag/tap, keyboard annotation controls, and View Transitions.',
    ],
    decisions: [
      {
        title: 'Consolidated CSS custom properties for dark and light themes',
        reasoning:
          'Centralized neutrals, --violet, --lavender, --impact (#FF5A7A / #D93A5C), --blueprint (#F3F0FF), and motion durations (--dur-instant through --dur-slow) in tokens.css so theme switches update every surface without hardcoded hex values.',
      },
      {
        title: 'Removed heroLoaded gating on primary CTAs',
        reasoning:
          'Rendering the description, primary actions, and stack pills immediately in the DOM prevents animation delays from blocking visitors on first paint while preserving an optional orchestrated entrance after Lock in.',
      },
      {
        title: 'BlueprintLens with mask-image and full fallback coverage',
        reasoning:
          'Using CSS radial-gradient mask-image driven by --mx and --my custom properties keeps animation on compositor-friendly properties while supporting touch drag/tap, keyboard toggling, and prefers-reduced-motion.',
      },
    ],
    outcome:
      'Consolidated the token system, wired a persistent dark/light theme toggle, added the skippable Agent Select intro, and shipped the Blueprint Lens case study viewer with hash deep-linking.',
    reflection:
      'Starting with a unified token layer and structured episode data model early would have avoided refactoring scattered per-component opacity and radius values later.',
    annotations: [
      {
        id: 'ep1-a1',
        title: 'Color roles',
        detail: '--bg #0F1923, --panel #17212B, --text #ECE8E1, --signal #FF4655, --cool #3FD1C4.',
        x: 24,
        y: 22,
      },
      {
        id: 'ep1-a2',
        title: 'Angular geometry',
        detail: 'Cards and buttons use --clip-angle-sm/md/lg with 1px --line borders and --container-max (1280px).',
        x: 54,
        y: 52,
      },
      {
        id: 'ep1-a3',
        title: 'Core components',
        detail: 'MatchFlowOverlay, Navbar, HeroSection, ProjectsSection, EpisodePage, BlueprintLens, and SettingsPanel.',
        x: 78,
        y: 74,
      },
    ],
  },
  {
    id: 'episode-02',
    slug: 'project-two',
    status: 'draft',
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
      src: null,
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
    ],
  },
  {
    id: 'episode-03',
    slug: 'project-three',
    status: 'draft',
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
      src: null,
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
    ],
  },
]
