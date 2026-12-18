import { ArrowUpRight, CornerUpLeft } from 'lucide-react'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import { journeyStore } from '../../scene3d/journeyStore'
import '../About/RoomAbout.css'
import './RoomContact.css'

// Contact, as shown in the 3D journey: the last beat, back in the room after
// leaving the laptop. CityScene sets the wrapper's opacity from the scroll.
// It reuses the About panel layout so both room beats read the same way.
export default function RoomContact() {
  const { email, github, facebook, linkedin, availability } = profile.contact
  const links = [
    email && { label: email, href: `mailto:${email}` },
    github && { label: 'GitHub', href: github, external: true },
    facebook && { label: 'Facebook', href: facebook, external: true },
    linkedin && { label: 'LinkedIn', href: linkedin, external: true },
  ].filter(Boolean)

  return (
    <section className="room-about room-contact" id="contact" aria-labelledby="room-contact-heading">
      <div className="room-about__panel">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            06
          </span>
          <HighlighterLabel>Contact</HighlighterLabel>
        </div>

        <h2 id="room-contact-heading" className="room-about__headline">
          Start a <em className="room-about__accent">conversation.</em>
        </h2>

        <p className="room-about__copy">{availability}</p>

        {links.length > 0 ? (
          <ul className="room-contact__links">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  className="room-contact__link"
                  href={l.href}
                  {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                >
                  {l.label} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="room-contact__placeholder">
            Content needed: email address, GitHub profile URL, and LinkedIn profile URL.
          </p>
        )}

        <button type="button" className="room-contact__back" onClick={() => journeyStore.focus('projects')}>
          <CornerUpLeft size={16} aria-hidden="true" /> Back to the projects
        </button>
      </div>
    </section>
  )
}
