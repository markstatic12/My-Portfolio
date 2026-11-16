import { useState } from 'react'
import RoundPanel from '../round/RoundPanel'
import './contact.css'

// TODO: Replace with real contact links and form endpoint before launch
const CONTACT_LINKS = [
  { label: 'GitHub', href: 'https://github.com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
]

export default function ContactSection() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'sent' | 'error'

  const validate = () => {
    const next = {}
    if (!name.trim()) next.name = 'Enter your name so I know who reached out.'
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Enter a valid email address for the reply.'
    }
    if (message.trim().length < 10) {
      next.message = 'Add at least 10 characters about the role or project.'
    }
    return next
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error')
      return
    }
    // TODO: Wire real form submission endpoint (Formspree / API)
    setStatus('sent')
    setName('')
    setEmail('')
    setMessage('')
  }

  return (
    <section className="contact-section" id="contact" aria-labelledby="contact-title">
      <div className="contact-section__inner">
        <div>
          <p className="contact-section__label">Party invite</p>
          <h2 id="contact-title" className="contact-section__title">
            Start a conversation.
          </h2>
          <p className="contact-section__copy">
            Open for frontend and UI/UX internship opportunities, collaborative builds, or
            walkthroughs of any case study in this portfolio.
          </p>
          <p className="contact-section__expectation">
            Usually replies within 24 to 48 hours.
          </p>

          <div className="contact-section__links" aria-label="External profiles">
            {CONTACT_LINKS.map((link) => (
              <a
                key={link.label}
                className="contact-section__link"
                href={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <RoundPanel
          id="party-invite-card"
          label="Party invite"
          extra="Locked on: send an invite or reach out via GitHub or LinkedIn."
        >
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="contact-form__field">
            <label className="contact-form__label" htmlFor="invite-name">
              Name
            </label>
            <input
              id="invite-name"
              className="contact-form__input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'invite-name-error' : undefined}
              autoComplete="name"
            />
            {errors.name && (
              <p id="invite-name-error" className="contact-form__error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="contact-form__field">
            <label className="contact-form__label" htmlFor="invite-email">
              Email
            </label>
            <input
              id="invite-email"
              className="contact-form__input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'invite-email-error' : undefined}
              autoComplete="email"
            />
            {errors.email && (
              <p id="invite-email-error" className="contact-form__error">
                {errors.email}
              </p>
            )}
          </div>

          <div className="contact-form__field">
            <label className="contact-form__label" htmlFor="invite-message">
              Message
            </label>
            <textarea
              id="invite-message"
              className="contact-form__input contact-form__input--textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'invite-message-error' : undefined}
            />
            {errors.message && (
              <p id="invite-message-error" className="contact-form__error">
                {errors.message}
              </p>
            )}
          </div>

          <button type="submit" className="contact-form__submit">
            Send invite
          </button>

          {status === 'sent' && (
            <div className="contact-form__status" role="status" aria-live="polite">
              Invite sent. Thanks for reaching out.
            </div>
          )}
          {status === 'error' && Object.keys(errors).length > 0 && (
            <div
              className="contact-form__status contact-form__status--error"
              role="alert"
            >
              Please fix the highlighted fields above before sending.
            </div>
          )}
          </form>
        </RoundPanel>
      </div>
    </section>
  )
}
