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
    line: 'Groupmates rate each other on the same ten criteria.',
    tools: ['React', 'Android'],
    domain: 'peertayo-web.onrender.com',
    imgPos: 'top center',
    category: 'Peer evaluation app',
    title: 'PeerTayo',
    summary:
      'Peer evaluation for group work. Everyone rates their groupmates on the same ten criteria, teachers see how the work was shared, and students see how their group rated them.',
    role: 'Developer (IT342 Group 4)',
    timeframe: '2026',
    stack: ['React', 'Vite', 'Spring Boot', 'PostgreSQL', 'Kotlin', 'Render'],
    problem:
      'Teachers and group leaders needed a fair way to see who did the work, without printing, collecting, and adding up rating sheets.',
    decisions: [
      {
        title: 'One set of criteria',
        reason:
          'Every form uses the same ten criteria and 1 to 5 scale, so ratings can be compared across the whole group.',
      },
      {
        title: 'Results wait for a release',
        reason:
          'Only the person who made the form sees the results at first, and the group sees them once they are released.',
      },
      {
        title: 'Names shown or hidden',
        reason:
          'Whoever sends the form chooses if names show, and everyone sees that choice before they answer.',
      },
      {
        title: 'One table for the group',
        reason:
          'Shows every average side by side with marks below 3 in red, opens to the comments, and downloads as a CSV.',
      },
    ],
    outcome:
      'Live on Render with a light redesign, a guide for first-time users, and an Android app connected to the live site.',
    links: {
      live: 'https://peertayo-web.onrender.com/',
      repo: 'https://github.com/markstatic12/IT342_PeerTayo_G4_Camoro',
    },
    preview: {
      src: '/images/project-peertayo.jpg',
      alt: 'PeerTayo landing page showing Ask the group who did the work and a student holding a phone',
    },
    images: [
      {
        src: '/images/project-peertayo.jpg',
        alt: 'PeerTayo landing page showing Ask the group who did the work and a student holding a phone',
      },
      {
        src: '/images/project-peertayo-rating.jpg',
        alt: 'PeerTayo rating sheet with criteria scored from 1 to 5 for an example groupmate',
      },
      {
        src: '/images/project-peertayo-results.jpg',
        alt: 'PeerTayo results table with averages for an example group of four, low marks in red',
      },
      {
        src: '/images/project-peertayo-dashboard.jpg',
        alt: 'PeerTayo dashboard with ratings left to give, an average, and a chart of example scores',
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
  {
    id: 'academeet',
    tier: 'featured',
    kind: 'Web app',
    status: 'Live',
    line: 'Where college students find, host, and join study sessions.',
    tools: ['React', 'Spring Boot'],
    domain: 'academeet-omega.vercel.app',
    imgPos: 'top center',
    category: 'Study session platform',
    title: 'AcadeMeet',
    summary:
      'Website where college students find, host, and join study sessions. Fully redesigned with a light, student-friendly look and a reading cat as the logo.',
    role: 'Frontend developer (team of three)',
    timeframe: '2025–2026',
    stack: ['React', 'Vite', 'Tailwind CSS', 'Spring Boot', 'PostgreSQL', 'Vercel'],
    problem:
      'College students needed one place to see what classmates are studying, when, and where, and to host a session of their own without setting up a group chat.',
    decisions: [
      {
        title: 'Light design with a reading cat',
        reason:
          'Replaced the dark interface with a light one, and used the cat from the logo on the main screens to keep studying friendly.',
      },
      {
        title: 'Dashboard that follows the day',
        reason:
          'The banner changes with the time of day and names the next session, with session counts and a calendar beside it.',
      },
      {
        title: 'Four-step hosting form',
        reason:
          'Splits hosting into topic, time, people, and a final check, with a live preview of what classmates will see.',
      },
      {
        title: 'Settings in tabs',
        reason:
          'Separates profile details, photos, and account, and previews the profile live as other students see it.',
      },
    ],
    outcome:
      'Live on Vercel with a new index page, login and signup with animated transitions, and layouts for laptop, tablet, and phone.',
    links: {
      live: 'https://academeet-omega.vercel.app',
      repo: 'https://github.com/markstatic12/AcadeMeet',
    },
    preview: {
      src: '/images/project-academeet.jpg',
      alt: 'AcadeMeet landing page showing Find people to study with and a cat looking over a laptop',
    },
    images: [
      {
        src: '/images/project-academeet.jpg',
        alt: 'AcadeMeet landing page showing Find people to study with and a cat looking over a laptop',
      },
      {
        src: '/images/project-academeet-dashboard.jpg',
        alt: 'AcadeMeet dashboard with a morning banner, session counts, a calendar, and example sessions',
      },
      {
        src: '/images/project-academeet-host.jpg',
        alt: 'AcadeMeet form for hosting a session, on step one of four, with a live preview beside it',
      },
      {
        src: '/images/project-academeet-settings.jpg',
        alt: 'AcadeMeet settings in three tabs, with a live preview of an example profile',
      },
    ],
  },
]

export const FEATURED_LIMIT = 4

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
