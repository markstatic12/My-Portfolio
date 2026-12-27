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
      ph('peertayo', 'evaluation-form', 'desktop screen', 'Evaluation form'),
      ph('peertayo', 'rubric-builder', 'interface detail', 'Rubric builder'),
      ph('peertayo', 'team-results', 'desktop screen', 'Team results'),
      ph('peertayo', 'mobile-evaluation', 'mobile screen', 'Mobile evaluation'),
      ph('peertayo', 'classroom-session', 'photo', 'Classroom session'),
      ph('peertayo', 'walkthrough', 'video clip', 'Walkthrough'),
      ph('peertayo', 'feedback-summary', 'interface detail', 'Feedback summary'),
      ph('peertayo', 'group-setup', 'mobile screen', 'Group setup'),
    ],
    pitch: {
      poster: '/images/placeholders/peertayo/pitch-poster.webp',
      video: null,
      placeholder: true,
    },
  },
  xor: {
    wall: [
      { src: '/images/project-xor.jpg', alt: 'XOR landing page', kind: 'desktop screen', label: 'Landing page', placeholder: false },
      ph('xor', 'smart-import', 'desktop screen', 'Smart Import'),
      ph('xor', 'flashcards', 'mobile screen', 'Flashcards'),
      ph('xor', 'quiz-mode', 'desktop screen', 'Quiz mode'),
      ph('xor', 'streak-calendar', 'interface detail', 'Streak calendar'),
      ph('xor', 'study-group', 'photo', 'Study group'),
      ph('xor', 'demo-clip', 'video clip', 'Demo clip'),
      ph('xor', 'pdf-to-quiz', 'interface detail', 'PDF to quiz'),
      ph('xor', 'badges', 'mobile screen', 'Badges'),
    ],
    pitch: {
      poster: '/images/placeholders/xor/pitch-poster.webp',
      video: null,
      placeholder: true,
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
}
