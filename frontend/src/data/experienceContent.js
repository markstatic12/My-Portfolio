// Experience inside the laptop, newest first. Entries marked placeholder are
// slots for real roles: replace them (title, org, period, text) or delete
// them. Placeholder entries are labelled on screen. Certificates live in
// certificatesContent.js.
import { profile } from './profile'

export const experience = [
  {
    id: 'cit-u',
    period: '2026',
    title: '4th-year IT student',
    org: profile.location,
    text: profile.experienceNote,
    tags: ['Java', 'Kotlin', 'React', 'Spring Boot'],
    placeholder: false,
  },
  {
    id: 'capstone',
    period: '2026',
    title: 'Capstone developer, DASIGConnect',
    org: 'CIT-U College of Computer Studies',
    text: 'Built the editorial pipeline and auto-publish flow now live for DOST Region 7 consortium partner institutions.',
    tags: ['Web app', 'Meta Graph API'],
    placeholder: false,
  },
  {
    id: 'role-placeholder',
    period: 'Year',
    title: 'Internship or freelance role',
    org: 'Company or client',
    text: 'One or two lines on what you shipped there and the result.',
    tags: ['Tag'],
    placeholder: true,
  },
]
