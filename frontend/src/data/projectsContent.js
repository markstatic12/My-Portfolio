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
    line: 'Turns class files into flashcards and quizzes for the whole group.',
    tools: ['Next.js', 'Supabase'],
    domain: 'xor-six.vercel.app',
    imgPos: 'top center',
    category: 'Study platform',
    title: 'XOR',
    summary:
      'Study app for classmates. One person uploads a PDF, AI turns it into flashcards and quizzes, and the whole group studies from it and sees who scored highest.',
    role: 'Developer',
    timeframe: '2026',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Google Gemini', 'Vercel'],
    problem:
      'Class notes end up scattered across PDFs, slides, and group chats, and reading them again does not tell students what they still get wrong.',
    decisions: [
      {
        title: 'Answers checked on tap',
        reason:
          'Each choice shows right or wrong with the reason straight away, and missed questions come back in rounds until they are right.',
      },
      {
        title: 'First try counts',
        reason:
          'The group ranking uses only the first attempt at each quiz, so retakes are practice and never change the scores.',
      },
      {
        title: 'One key for the group',
        reason:
          'Classmates join a subject with a key and get every file, deck, and quiz. The owner can replace the key or pause joining.',
      },
      {
        title: 'Files or pasted text',
        reason:
          'Quizzes and flashcards can come from PDFs up to 50 MB or from pasted text, with a ready prompt to copy into any AI.',
      },
    ],
    outcome:
      'Live on Vercel with a light violet and yellow redesign, eight kinds of questions, daily streaks, and a calendar for deadlines.',
    links: {
      live: 'https://xor-six.vercel.app/',
      repo: 'https://github.com/dadoyyy/xor',
    },
    preview: {
      src: '/images/project-xor.jpg',
      alt: 'XOR landing page showing Class files in, Flashcards and quizzes out, beside a stack of study cards',
    },
    images: [
      {
        src: '/images/project-xor.jpg',
        alt: 'XOR landing page showing Class files in, Flashcards and quizzes out, beside a stack of study cards',
      },
      {
        src: '/images/project-xor-dashboard.jpg',
        alt: 'XOR home page with a waving corgi, an example study streak, top scores, and upcoming deadlines',
      },
      {
        src: '/images/project-xor-quiz.jpg',
        alt: 'XOR quiz showing a wrong answer in red, the right answer in green, and the reason below',
      },
      {
        src: '/images/project-xor-ranking.jpg',
        alt: 'XOR group ranking for an example subject, with the top three classmates on a podium',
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
  {
    id: 'gradenest',
    tier: 'featured',
    kind: 'Web app',
    status: 'Live',
    line: 'Students see their grade before report card day.',
    tools: ['Django', 'PostgreSQL'],
    domain: 'gradenest-lime.vercel.app',
    imgPos: 'top center',
    category: 'Grade tracker',
    title: 'GradeNest',
    summary:
      'Grade tracker for junior and senior high school students in the Philippines. They enter their scores, and it works out their grade with the DepEd formula and shows what they still need.',
    role: 'Product owner and frontend developer (team of seven)',
    timeframe: '2025–2026',
    stack: ['Django', 'Python', 'HTML', 'CSS', 'JavaScript', 'PostgreSQL', 'Vercel'],
    problem:
      'Quizzes, projects, and exams each count for a different share of the grade, so students often found out where they stood only when the report card came out.',
    decisions: [
      {
        title: 'DepEd rules built in',
        reason:
          'Applies the shares for each subject and grade level and the report card conversion for this school year, so students never do the math.',
      },
      {
        title: 'Grade moves as you type',
        reason:
          'Adding a score shows the new grade before it is saved, so students see how much one quiz or exam changes it.',
      },
      {
        title: 'What you still need',
        reason:
          'Each subject lists the percentage needed on the remaining work to reach 75, 80, or 90, and says when a grade is out of reach.',
      },
      {
        title: 'A bird that points things out',
        reason:
          'The bird in the side panel flags subjects below passing or slipping, and the same bird greets students on the landing and login pages.',
      },
    ],
    outcome:
      'Live on Vercel after a full redesign, covering Grades 7 to 12. It started as a class project at CIT-U.',
    links: {
      live: 'https://gradenest-lime.vercel.app/',
    },
    preview: {
      src: '/images/project-gradenest.jpg',
      alt: 'GradeNest landing page showing See your grade before report card day and a bird in a nest',
    },
    images: [
      {
        src: '/images/project-gradenest.jpg',
        alt: 'GradeNest landing page showing See your grade before report card day and a bird in a nest',
      },
      {
        src: '/images/project-gradenest-dashboard.jpg',
        alt: 'GradeNest dashboard with an example general average, a chart by term, and a goals calendar',
      },
      {
        src: '/images/project-gradenest-score.jpg',
        alt: 'GradeNest form for adding a score, previewing an example Mathematics grade going from 80 to 81',
      },
      {
        src: '/images/project-gradenest-subject.jpg',
        alt: 'GradeNest subject page with example scores by type and what is still needed for each level',
      },
    ],
  },
  {
    id: 'kotori',
    tier: 'featured',
    kind: 'Study app',
    status: 'Live',
    line: 'Takes you from zero Japanese to your first JLPT test.',
    tools: ['React', 'TypeScript'],
    domain: 'kotori-jlpt.vercel.app',
    imgPos: 'top center',
    category: 'Language learning app',
    title: 'Kotori',
    summary:
      'Study app for people starting Japanese from zero. It teaches the letters, words, and sentences of the JLPT N5, the first level of the Japanese test, and brings each one back before it is forgotten.',
    role: 'Designer and developer',
    timeframe: '2026–2027',
    stack: ['React', 'TypeScript', 'Vite', 'CSS', 'Supabase', 'PWA', 'Vercel'],
    problem:
      'Beginners often have their lessons in one app and their flashcards in another, with nothing to say what comes next, so what they learn on Monday is gone by Friday.',
    decisions: [
      {
        title: 'One button for what is next',
        reason:
          'Home opens the next unfinished part with one button, and puts reviews first when more than ten are waiting.',
      },
      {
        title: 'Writing checked line by line',
        reason:
          'Each stroke is checked as the pen lifts. A wrong one turns red and says why, such as the direction it should go.',
      },
      {
        title: 'Sentences that move into place',
        reason:
          'A bird takes an English sentence apart, moves the parts into Japanese order, and turns each one into Japanese out loud.',
      },
      {
        title: 'Reviews on a schedule',
        reason:
          'Whatever you learn comes back after longer and longer waits, and a missed answer starts again from a short one.',
      },
    ],
    outcome:
      'Live on Vercel and free, with both alphabets, 104 kanji, 25 lessons, and a practice test. It installs on a phone and works without internet.',
    links: {
      live: 'https://kotori-jlpt.vercel.app/',
    },
    preview: {
      src: '/images/project-kotori.jpg',
      alt: 'Kotori opening page showing Learn Japanese from zero and a bird on a small island with Mount Fuji',
    },
    images: [
      {
        src: '/images/project-kotori.jpg',
        alt: 'Kotori opening page showing Learn Japanese from zero and a bird on a small island with Mount Fuji',
      },
      {
        src: '/images/project-kotori-home.jpg',
        alt: 'Kotori home page with example progress, a button to continue, four kinds of practice, and a calendar',
      },
      {
        src: '/images/project-kotori-sentence.jpg',
        alt: 'Kotori sentence lesson with I am a student in Japanese, split into colored parts and read out by a bird',
      },
      {
        src: '/images/project-kotori-writing.jpg',
        alt: 'Kotori writing practice with a wrong stroke in red and the reason below it',
      },
    ],
  },
]

export const FEATURED_LIMIT = 6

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
