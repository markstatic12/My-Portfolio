// Showcase media for each project inside the laptop: the screen wall and
// the video pitch. Entries marked placeholder are generated stand-ins
// (frontend/scripts/make_placeholders.py) that show what kind of image or
// clip belongs there. Replace the file or the entry when real media exists;
// set pitch.video to an .mp4 or .webm path to play a real pitch.
const ph = (project, name, kind, label) => ({
  src: `/images/placeholders/${project}/${name}.webp`,
  alt: `Placeholder for a ${label} ${kind}`,
  kind,
  label,
  placeholder: true,
})

export const projectMedia = {
  dasigconnect: {
    wall: [
      { src: '/images/project-dasigconnect.jpg', alt: 'DASIGConnect landing page', kind: 'desktop screen', label: 'Landing page', placeholder: false },
      ph('dasigconnect', 'submission-form', 'desktop screen', 'Submission form'),
      ph('dasigconnect', 'readiness-check', 'interface detail', 'Readiness check'),
      ph('dasigconnect', 'publish-queue', 'desktop screen', 'Publish queue'),
      ph('dasigconnect', 'facebook-preview', 'mobile screen', 'Facebook preview'),
      ph('dasigconnect', 'partner-heis', 'photo', 'Partner HEIs'),
      ph('dasigconnect', 'demo-clip', 'video clip', 'Demo clip'),
      ph('dasigconnect', 'admin-dashboard', 'desktop screen', 'Admin dashboard'),
      ph('dasigconnect', 'mobile-review', 'mobile screen', 'Mobile review'),
    ],
    pitch: {
      poster: '/images/placeholders/dasigconnect/pitch-poster.webp',
      video: null,
      placeholder: true,
    },
  },
  peertayo: {
    wall: [
      { src: '/images/project-peertayo.jpg', alt: 'PeerTayo landing page', kind: 'desktop screen', label: 'Landing page', placeholder: false },
      { src: '/images/project-peertayo-rating.jpg', alt: 'PeerTayo rating sheet', kind: 'desktop screen', label: 'Rating sheet', placeholder: false },
      { src: '/images/project-peertayo-results.jpg', alt: 'PeerTayo group results', kind: 'desktop screen', label: 'Group results', placeholder: false },
      { src: '/images/project-peertayo-dashboard.jpg', alt: 'PeerTayo dashboard', kind: 'desktop screen', label: 'Dashboard', placeholder: false },
      { src: '/images/project-peertayo-login.jpg', alt: 'PeerTayo sign-in page', kind: 'desktop screen', label: 'Sign in', placeholder: false },
      { src: '/images/project-peertayo-phone.jpg', alt: 'PeerTayo dashboard on a phone', kind: 'mobile screen', label: 'Mobile dashboard', placeholder: false },
    ],
    pitch: {
      poster: '/images/project-peertayo-pitch.webp',
      video: '/videos/peertayo-pitch.mp4',
      placeholder: false,
    },
  },
  xor: {
    wall: [
      { src: '/images/project-xor.jpg', alt: 'XOR landing page', kind: 'desktop screen', label: 'Landing page', placeholder: false },
      { src: '/images/project-xor-dashboard.jpg', alt: 'XOR home page', kind: 'desktop screen', label: 'Home', placeholder: false },
      { src: '/images/project-xor-quiz.jpg', alt: 'XOR quiz with checked answers', kind: 'desktop screen', label: 'Quiz', placeholder: false },
      { src: '/images/project-xor-ranking.jpg', alt: 'XOR group ranking', kind: 'desktop screen', label: 'Group ranking', placeholder: false },
      { src: '/images/project-xor-flashcards.jpg', alt: 'XOR flashcard', kind: 'desktop screen', label: 'Flashcards', placeholder: false },
      { src: '/images/project-xor-subjects.jpg', alt: 'XOR subjects page', kind: 'desktop screen', label: 'Subjects', placeholder: false },
      { src: '/images/project-xor-login.jpg', alt: 'XOR login page', kind: 'desktop screen', label: 'Login', placeholder: false },
      { src: '/images/project-xor-phone.jpg', alt: 'XOR landing page on a phone', kind: 'mobile screen', label: 'Mobile landing page', placeholder: false },
    ],
    pitch: {
      poster: '/images/project-xor-pitch.webp',
      video: '/videos/xor-pitch.mp4',
      placeholder: false,
    },
  },
  academeet: {
    wall: [
      { src: '/images/project-academeet.jpg', alt: 'AcadeMeet landing page', kind: 'desktop screen', label: 'Landing page', placeholder: false },
      { src: '/images/project-academeet-dashboard.jpg', alt: 'AcadeMeet dashboard', kind: 'desktop screen', label: 'Dashboard', placeholder: false },
      { src: '/images/project-academeet-host.jpg', alt: 'AcadeMeet form for hosting a session', kind: 'desktop screen', label: 'Host a session', placeholder: false },
      { src: '/images/project-academeet-settings.jpg', alt: 'AcadeMeet settings', kind: 'desktop screen', label: 'Settings', placeholder: false },
      { src: '/images/project-academeet-login.jpg', alt: 'AcadeMeet login page', kind: 'desktop screen', label: 'Login', placeholder: false },
      { src: '/images/project-academeet-phone.jpg', alt: 'AcadeMeet dashboard on a phone', kind: 'mobile screen', label: 'Mobile dashboard', placeholder: false },
    ],
    pitch: {
      poster: '/images/project-academeet-pitch.webp',
      video: '/videos/academeet-pitch.mp4',
      placeholder: false,
    },
  },
  gradenest: {
    wall: [
      { src: '/images/project-gradenest.jpg', alt: 'GradeNest landing page', kind: 'desktop screen', label: 'Landing page', placeholder: false },
      { src: '/images/project-gradenest-dashboard.jpg', alt: 'GradeNest dashboard', kind: 'desktop screen', label: 'Dashboard', placeholder: false },
      { src: '/images/project-gradenest-score.jpg', alt: 'GradeNest form for adding a score', kind: 'desktop screen', label: 'Add a score', placeholder: false },
      { src: '/images/project-gradenest-subject.jpg', alt: 'GradeNest subject page', kind: 'desktop screen', label: 'Subject', placeholder: false },
      { src: '/images/project-gradenest-report.jpg', alt: 'GradeNest report card', kind: 'desktop screen', label: 'Report card', placeholder: false },
      { src: '/images/project-gradenest-login.jpg', alt: 'GradeNest login page', kind: 'desktop screen', label: 'Login', placeholder: false },
      { src: '/images/project-gradenest-phone.jpg', alt: 'GradeNest dashboard on a phone', kind: 'mobile screen', label: 'Mobile dashboard', placeholder: false },
    ],
    pitch: {
      poster: '/images/project-gradenest-pitch.webp',
      video: '/videos/gradenest-pitch.mp4',
      placeholder: false,
    },
  },
  kotori: {
    wall: [
      { src: '/images/project-kotori.jpg', alt: 'Kotori opening page', kind: 'desktop screen', label: 'Opening page', placeholder: false },
      { src: '/images/project-kotori-home.jpg', alt: 'Kotori home page', kind: 'desktop screen', label: 'Home', placeholder: false },
      { src: '/images/project-kotori-sentence.jpg', alt: 'Kotori sentence lesson', kind: 'desktop screen', label: 'Sentence lesson', placeholder: false },
      { src: '/images/project-kotori-writing.jpg', alt: 'Kotori writing practice', kind: 'desktop screen', label: 'Writing', placeholder: false },
      { src: '/images/project-kotori-progress.jpg', alt: 'Kotori progress page', kind: 'desktop screen', label: 'Progress', placeholder: false },
      { src: '/images/project-kotori-rewards.jpg', alt: 'Kotori badges and growing bird', kind: 'desktop screen', label: 'Rewards', placeholder: false },
      { src: '/images/project-kotori-login.jpg', alt: 'Kotori login page', kind: 'desktop screen', label: 'Login', placeholder: false },
      { src: '/images/project-kotori-phone.jpg', alt: 'Kotori home page on a phone', kind: 'mobile screen', label: 'Mobile home', placeholder: false },
    ],
    pitch: {
      poster: '/images/project-kotori-pitch.webp',
      video: '/videos/kotori-pitch.mp4',
      placeholder: false,
    },
  },
}
