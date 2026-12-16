export const projects = [
  {
    id: 'dasigconnect',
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
