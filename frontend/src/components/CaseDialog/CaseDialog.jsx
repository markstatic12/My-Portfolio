import { ArrowRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import './CaseDialog.css'

// One project in full: the pitch with sound, then the problem, the decisions
// and their reasons, what shipped, and the real screens. Native <dialog data-lenis-prevent>, so
// focus moves in, Escape closes, and focus returns to the button after.
export default function CaseDialog({ project, next, onNext, onClose }) {
  const ref = useRef(null)
  const { pitch, screens, links } = project

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    ref.current.scrollTop = 0
    ref.current.querySelector('.case__title').focus({ preventScroll: true })
  }, [project.id])

  const close = () => ref.current.close()

  return (
    <dialog data-lenis-prevent
      ref={ref}
      className="case"
      style={{ '--light': project.light }}
      aria-labelledby="case-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="case__inner" key={project.id}>
        <button type="button" className="case__close" onClick={close} aria-label="Close">
          <X size={22} aria-hidden="true" />
        </button>

        {pitch ? (
          <video
            className="case__pitch"
            src={pitch.video}
            poster={pitch.poster}
            controls
            autoPlay
            playsInline
            aria-label={`${project.title} video pitch`}
          />
        ) : (
          <img className="case__pitch" src={project.preview.src} alt={project.preview.alt} />
        )}

        <div className="case__body">
          <header className="case__head">
            <h2 className="case__title" id="case-title" tabIndex={-1}>
              {project.title}
            </h2>
            <p className="case__summary">{project.summary}</p>
            <p className="case__actions">
              <a className="button button--light" href={links.live} target="_blank" rel="noreferrer">
                Visit the site
              </a>
              {links.repo && (
                <a className="text-link" href={links.repo} target="_blank" rel="noreferrer">
                  Read the code
                </a>
              )}
            </p>
          </header>

          <dl className="case__facts">
            <div>
              <dt>My role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>When</dt>
              <dd>{project.timeframe}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.stack.join(', ')}</dd>
            </div>
          </dl>

          <section>
            <h3>The problem</h3>
            <p>{project.problem}</p>
          </section>

          <section>
            <h3>What I decided, and why</h3>
            <ul className="case__decisions">
              {project.decisions.map((d) => (
                <li key={d.title}>
                  <strong>{d.title}</strong>
                  <p>{d.reason}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3>What shipped</h3>
            <p>{project.outcome}</p>
          </section>
        </div>

        {screens.length > 1 && (
          <ul className="case__screens" aria-label={`${project.title} screens`}>
            {screens.map((s) => (
              <li key={s.src} className={s.kind === 'mobile screen' ? 'is-phone' : undefined}>
                <figure>
                  <img src={s.src} alt={s.alt} loading="lazy" decoding="async" />
                  <figcaption>{s.label}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}

        <button type="button" className="case__next" style={{ '--own': next.light }} onClick={onNext}>
          <span className="sr-only">Next project: </span>
          {next.title}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </dialog>
  )
}
