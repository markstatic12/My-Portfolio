import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import { useSectionNav } from '../../data/SectionContext'
import './Contact.css'

export default function Contact() {
  const { navigateTo } = useSectionNav()
  const { email, github, linkedin, availability } = profile.contact
  const hasAnyLink = Boolean(email || github || linkedin)

  return (
    <section className="section-view contact" id="contact" aria-labelledby="contact-heading">
      <div className="section-view__inner">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            06
          </span>
          <HighlighterLabel>Contact</HighlighterLabel>
        </div>
        <h2 id="contact-heading" className="section-view__title" tabIndex={-1}>
          Start a conversation.
        </h2>

        <div className="contact__grid">
          <GlassCard label="Availability">
            <p className="contact__text">{availability}</p>
            <div className="contact__actions">
              {email ? (
                <a className="contact__primary" href={`mailto:${email}`}>
                  Send email
                </a>
              ) : (
                <button
                  type="button"
                  className="contact__primary"
                  onClick={() => navigateTo('projects')}
                >
                  View projects
                </button>
              )}
            </div>
          </GlassCard>

          <GlassCard label="Direct links">
            {hasAnyLink ? (
              <ul className="contact__links">
                {email && (
                  <li>
                    <a className="contact__link" href={`mailto:${email}`}>
                      {email}
                    </a>
                  </li>
                )}
                {github && (
                  <li>
                    <a className="contact__link" href={github} target="_blank" rel="noreferrer">
                      GitHub
                    </a>
                  </li>
                )}
                {linkedin && (
                  <li>
                    <a className="contact__link" href={linkedin} target="_blank" rel="noreferrer">
                      LinkedIn
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="contact__placeholder">
                Content needed: email address, GitHub profile URL, and LinkedIn profile URL.
              </p>
            )}
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
