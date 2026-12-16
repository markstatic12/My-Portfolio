import { Code, ExternalLink, Play, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import './ProjectDialog.css'

// A project's details, opened from its card: the video pitch, what it is,
// the decisions behind it, the outcome, links, and a few of its screens.
// Native <dialog>: focus moves in, Escape closes, focus returns on close.
export default function ProjectDialog({ project, media, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  const close = () => ref.current?.close()
  const { pitch, wall } = media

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
            <video className="pd__media" src={pitch.video} poster={pitch.poster} controls preload="none" />
          ) : (
            <>
              <img className="pd__media" src={pitch.poster} alt="" decoding="async" />
              <span className="pd__play" aria-hidden="true">
                <Play size={22} strokeWidth={2} />
              </span>
            </>
          )}
          <figcaption className="pd__caption">
            <span className="ls__tag">{pitch.video ? 'Video pitch' : 'Video pitch placeholder'}</span>
            <span>{pitch.video ? project.title : 'Coming soon'}</span>
          </figcaption>
        </figure>

        <div className="pd__body">
          <div className="pd__meta">
            <span className="pd__pill">{project.category}</span>
            <span className="pd__pill pd__pill--quiet">{project.timeframe}</span>
          </div>
          <h2 id={`pd-title-${project.id}`} className="pd__title">
            {project.title}
          </h2>
          <p className="pd__role">{project.role}</p>
          <p className="pd__summary">{project.summary}</p>

          <div className="pd__cols">
            <div>
              <h3 className="pd__label">Problem</h3>
              <p className="pd__text">{project.problem}</p>
            </div>
            <div>
              <h3 className="pd__label">Outcome</h3>
              <p className="pd__text">{project.outcome}</p>
            </div>
          </div>

          <h3 className="pd__label">Key decisions</h3>
          <ul className="pd__decisions">
            {project.decisions.map((d) => (
              <li key={d.title}>
                <span className="pd__decision-title">{d.title}</span>
                <span className="pd__text">{d.reason}</span>
              </li>
            ))}
          </ul>

          <h3 className="pd__label">Screens</h3>
          <ul className="pd__screens">
            {wall.slice(0, 6).map((tile) => (
              <li key={tile.src}>
                <img src={tile.src} alt={tile.alt} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>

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
          </div>
        </div>
      </div>
    </dialog>
  )
}
