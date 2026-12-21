// Every project lives here. The layout never changes when one is added:
// only its tier does.
//   tier      'featured' (the slideshow, at most FEATURED_LIMIT), 'index'
//             (the All work list) or 'archive' (listed last, collapsed)
//   kind      short filter label for the All work list
//   status    'Live', 'Shipped' or 'In progress'
//   line      the one sentence on the card: an outcome or a constraint
//   tools     two names shown on the card's proof line
// Optional case fields, shown in the dialog only when present:
//   constraint  what made it hard
//   reflection  what you would change now
export const projects = [
  {
    id: 'dasigconnect',
    tier: 'featured',
    kind: 'Capstone',
    status: 'Live',
    line: 'One Facebook page for every partner institution in Central Visayas.',
    tools: ['Editorial pipeline', 'Meta Graph API'],
    domain: 'dasigconnect.com',
    imgPos: 'left top',
    category: 'Editorial platform',
    title: 'DASIGConnect',
    summary:
      'Centralized editorial workflow connecting Higher Education Institutions across Central Visayas to coordinate, validate, and auto-publish verified content to the official DASIG Facebook Page.',
    role: 'Capstone developer (CIT-U CCS)',
    timeframe: '2026',
    stack: ['Web App', 'Editorial Pipeline', 'Meta Graph API', 'Multi-HEI'],
    problem:
      'Partner universities and regional SUCs needed a unified workflow to coordinate, validate, and schedule science and student innovation posts without fragmented handoffs.',
    decisions: [
      {
        title: 'Centralized editorial pipeline',
        reason:
          'Combined multi-institution validation, structured scheduling, and real-time social pre-flight previews in one shared workflow.',
      },
      {
        title: '7-point readiness check & Auto-Publish',
        reason:
          'Automated checks for caption length, event dates, and image aspect ratios before publishing via Meta Graph API v21.0.',
      },
    ],
    outcome:
      'Deployed live at dasigconnect.com for DOST Region 7 consortium partner institutions.',
    links: {
      live: 'https://www.dasigconnect.com/',
      repo: 'https://github.com/dasigconnect-dev/DASIGConnect',
    },
    preview: {
      src: '/images/project-dasigconnect.jpg',
      alt: 'DASIGConnect landing page showing One platform, Every institution, One Facebook page',
    },
    images: [
      {
        src: '/images/project-dasigconnect.jpg',
        alt: 'DASIGConnect landing page showing One platform, Every institution, One Facebook page',
      },
    ],
  },
  {
    id: 'peertayo',
    tier: 'featured',
    kind: 'Web app',
    status: 'Live',
    line: 'Structured, private teammate reviews for classrooms and project groups.',
    tools: ['Peer evaluation', 'Render'],
    domain: 'peertayo-web.onrender.com',
    imgPos: 'top center',
    category: 'Peer evaluation app',
    title: 'PeerTayo',
    summary:
      'Peer evaluation platform built for classrooms, organizations, and collaborative groups to assess teammates with structured, private, and actionable feedback.',
    role: 'Developer (IT342 Group 4)',
    timeframe: '2026',
    stack: ['Web App', 'Peer Evaluation', 'Render', 'GitHub'],
    problem:
      'Classrooms and collaborative groups needed a structured, private way to collect and review actionable peer evaluations.',
    decisions: [
      {
        title: 'Structured peer evaluation workflow',
        reason:
          'Designed clear, private assessment flows tailored for classrooms, organizations, and project teams.',
      },
      {
        title: 'Live cloud deployment',
        reason:
          'Hosted on Render (peertayo-web.onrender.com) alongside the IT342_PeerTayo_G4_Camoro GitHub repository.',
      },
    ],
    outcome:
      'Live web deployment accessible on Render with public repository documentation.',
    links: {
      live: 'https://peertayo-web.onrender.com/',
      repo: 'https://github.com/markstatic12/IT342_PeerTayo_G4_Camoro',
    },
    preview: {
      src: '/images/project-peertayo.jpg',
      alt: 'PeerTayo landing page showing Peer Evaluation Reimagined for Real Teams',
    },
    images: [
      {
        src: '/images/project-peertayo.jpg',
        alt: 'PeerTayo landing page showing Peer Evaluation Reimagined for Real Teams',
      },
    ],
  },
  {
    id: 'xor',
    tier: 'featured',
    kind: 'Study app',
    status: 'Live',
    line: 'Turns lecture PDFs and notes into quizzes, with daily streaks.',
    tools: ['Smart Import', 'Flashcards'],
    domain: 'xor-six.vercel.app',
    imgPos: 'left top',
    category: 'Study platform',
    title: 'XOR',
    summary:
      'Collaborative study platform that turns lecture PDFs or formatted Q&A, Multiple Choice, and Fill-in-the-Blank text into flashcards and quizzes while tracking deadlines and daily streaks.',
    role: 'Developer',
    timeframe: '2026',
    stack: ['Smart Import', 'Flashcards & Quizzes', 'Vercel', 'GitHub'],
    problem:
      'Students needed a faster way to turn lecture PDFs and study notes into interactive flashcards and quizzes while keeping track of deadlines and daily study streaks.',
    decisions: [
      {
        title: 'Smart Import & multi-format quiz generation',
        reason:
          'Supports lecture PDFs plus Q&A, Multiple Choice, and Fill-in-the-Blank inputs to generate study sets quickly.',
      },
      {
        title: 'Calendar & streak tracking',
        reason:
          'Pairs deadline tracking with daily streaks and badges, deployed on Vercel (xor-six.vercel.app).',
      },
    ],
    outcome:
      'Live deployment on Vercel linked directly to the GitHub repository.',
    links: {
      live: 'https://xor-six.vercel.app/',
      repo: 'https://github.com/dadoyyy/xor',
    },
    preview: {
      src: '/images/project-xor.jpg',
      alt: 'XOR landing page showing Study together, Stay on streak every day',
    },
    images: [
      {
        src: '/images/project-xor.jpg',
        alt: 'XOR landing page showing Study together, Stay on streak every day',
      },
    ],
  },
]

export const FEATURED_LIMIT = 3

export const featuredProjects = projects
  .filter((p) => p.tier === 'featured')
  .slice(0, FEATURED_LIMIT)

// Featured first, then the index, then the archive: the order the All work
// list and the dialog's Next button follow.
const TIER_ORDER = { featured: 0, index: 1, archive: 2 }
export const allWork = [...projects].sort(
  (a, b) => (TIER_ORDER[a.tier] ?? 1) - (TIER_ORDER[b.tier] ?? 1),
)

export const moreWorkLink = {
  label: 'More on GitHub',
  href: 'https://github.com/markstatic12',
}
