import { ArrowRight, Code, ExternalLink, Play, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import './ProjectDialog.css'

const pad2 = (n) => String(n).padStart(2, '0')

// A project's case, opened from its card or row: the video pitch, then the
// story in a fixed order (problem, constraint, decisions, what shipped, what
// I would change), the links, and a Next button so a reader can go on to the
// next case without closing. Steps without content are left out.
// Native <dialog>: focus moves in, Escape closes, focus returns on close.
export default function ProjectDialog({ project, media, position, total, next, onNext, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  // Next swaps the project in place: start the new case from its top.
  useEffect(() => {
    const d = ref.current
    if (!d) return
    d.scrollTop = 0
    d.querySelector('.pd__title')?.focus({ preventScroll: true })
  }, [project.id])

  const steps = [
    project.problem && { label: 'The problem', body: <p className="pd__text">{project.problem}</p> },
    project.constraint && { label: 'The constraint', body: <p className="pd__text">{project.constraint}</p> },
    project.decisions?.length > 0 && {
      label: 'Key decisions',
      body: (
        <ul className="pd__decisions">
          {project.decisions.map((d) => (
            <li key={d.title}>
              <span className="pd__decision-title">{d.title}</span>
              <span className="pd__text">{d.reason}</span>
            </li>
          ))}
        </ul>
      ),
    },
    project.outcome && { label: 'What shipped', body: <p className="pd__text">{project.outcome}</p> },
    project.reflection && { label: 'What I would change', body: <p className="pd__text">{project.reflection}</p> },
  ].filter(Boolean)

  const close = () => ref.current?.close()
  const { pitch } = media

  return (
    <dialog
      ref={ref}
      className="pd"
      aria-labelledby={`pd-title-${project.id}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="pd__inner">
        <button type="button" className="pd__close" onClick={close} aria-label="Close project details">
          <X size={18} aria-hidden="true" />
        </button>

        <figure className="pd__pitch">
          {pitch.video ? (
            <video
              className="pd__media"
              src={pitch.video}
              poster={pitch.poster}
              controls
              playsInline
              preload="none"
              aria-label={`${project.title} video pitch`}
            />
          ) : (
            <>
              <img className="pd__media" src={pitch.poster} alt="" decoding="async" />
              <span className="pd__play" aria-hidden="true">
                <Play size={22} strokeWidth={2} />
              </span>
              {/* Placeholders only: over a real video it would cover the controls. */}
              <figcaption className="pd__caption">
                <span className="ls__tag">Video pitch placeholder</span>
                <span>Coming soon</span>
              </figcaption>
            </>
          )}
        </figure>

        <div className="pd__body">
          <div className="pd__meta">
            {position && total && (
              <span className="pd__count">
                Case {pad2(position)} of {pad2(total)}
              </span>
            )}
            <span className="pd__pill">{project.kind ?? project.category}</span>
            <span className="pd__pill pd__pill--quiet">{project.timeframe}</span>
          </div>
          <h2 id={`pd-title-${project.id}`} className="pd__title" tabIndex={-1}>
            {project.title}
          </h2>
          <p className="pd__role">{project.role}</p>
          <p className="pd__summary">{project.summary}</p>

          <ol className="pd__steps">
            {steps.map((step, i) => (
              <li key={step.label} className="pd__step">
                <span className="pd__step-num" aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <div>
                  <h3 className="pd__label">{step.label}</h3>
                  {step.body}
                </div>
              </li>
            ))}
          </ol>

          <div className="pd__links">
            {project.links.live && (
              <a className="pd__link" href={project.links.live} target="_blank" rel="noreferrer">
                Visit live site <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
            {project.links.repo && (
              <a className="pd__link pd__link--ghost" href={project.links.repo} target="_blank" rel="noreferrer">
                View code <Code size={14} aria-hidden="true" />
              </a>
            )}
            {next && (
              <button type="button" className="pd__link pd__link--ghost pd__next" onClick={onNext}>
                Next: {next.title} <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
