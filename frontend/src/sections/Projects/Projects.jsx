import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { projects } from '../../data/projectsContent'
import './Projects.css'

export default function Projects() {
  const [selectedId, setSelectedId] = useState(null)
  const prefersReduced = useReducedMotion()
  const triggerRef = useRef(null)
  const closeBtnRef = useRef(null)

  const selectedProject = projects.find((p) => p.id === selectedId) ?? null

  const closeProject = useCallback(() => {
    setSelectedId(null)
    requestAnimationFrame(() => {
      triggerRef.current?.focus({ preventScroll: true })
    })
  }, [])

  useEffect(() => {
    if (!selectedProject) return undefined
    closeBtnRef.current?.focus({ preventScroll: true })
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeProject()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [closeProject, selectedProject])

  return (
    <section className="section-view projects" id="projects" aria-labelledby="projects-heading">
      <div className="section-view__inner">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            04
          </span>
          <HighlighterLabel>Projects</HighlighterLabel>
        </div>
        <h2 id="projects-heading" className="section-view__title" tabIndex={-1}>
          Selected work and case studies.
        </h2>

        {selectedProject ? (
          <motion.article
            layoutId={prefersReduced ? undefined : `project-card-${selectedProject.id}`}
            className="project-case"
            aria-labelledby="case-study-title"
          >
            <div className="project-case__top">
              <button
                ref={closeBtnRef}
                type="button"
                className="project-case__back"
                onClick={closeProject}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to projects</span>
              </button>
              <span className="project-case__meta">
                {selectedProject.role} · {selectedProject.timeframe}
              </span>
            </div>

            <h3 id="case-study-title" className="project-case__title">
              {selectedProject.title}
            </h3>
            <p className="project-case__summary">{selectedProject.summary}</p>

            <div className="project-case__grid">
              <GlassCard label="Problem">
                <p className="project-case__text">{selectedProject.problem}</p>
              </GlassCard>

              <GlassCard label="Outcome">
                <p className="project-case__text">{selectedProject.outcome}</p>
                {!selectedProject.links.live && !selectedProject.links.repo && (
                  <p className="project-case__placeholder">
                    Content needed: live demo and repository links
                  </p>
                )}
              </GlassCard>
            </div>

            <GlassCard label="Key decisions" className="project-case__decisions-card">
              <ul className="project-case__decisions">
                {selectedProject.decisions.map((decision) => (
                  <li key={decision.title} className="project-case__decision">
                    <strong className="project-case__decision-title">{decision.title}</strong>
                    <p className="project-case__text">{decision.reason}</p>
                  </li>
                ))}
              </ul>
            </GlassCard>

            {selectedProject.images?.length > 0 && (
              <div className="project-case__media-grid">
                {selectedProject.images.map((img) => (
                  <figure className="project-case__figure" key={img.src}>
                    <img
                      className="project-case__img"
                      src={img.src}
                      alt={img.alt}
                      width={1200}
                      height={750}
                      loading="lazy"
                    />
                  </figure>
                ))}
              </div>
            )}
          </motion.article>
        ) : (
          <ul className="projects__grid">
            {projects.map((project) => (
              <li key={project.id} className="projects__item">
                <motion.div
                  layoutId={prefersReduced ? undefined : `project-card-${project.id}`}
                  className="projects__motion-wrap"
                >
                  <GlassCard
                    as="button"
                    type="button"
                    interactive
                    label={project.timeframe}
                    className="projects__card-btn"
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget
                      setSelectedId(project.id)
                    }}
                  >
                    <h3 className="projects__card-title">{project.title}</h3>
                    <p className="projects__card-summary">{project.summary}</p>
                    <ul className="projects__stack" aria-label="Stack">
                      {project.stack.map((tech) => (
                        <li key={tech} className="projects__tag">
                          {tech}
                        </li>
                      ))}
                    </ul>
                    <span className="projects__open-hint">View project</span>
                  </GlassCard>
                </motion.div>
              </li>
            ))}

            <li className="projects__item">
              <GlassCard label="Upcoming">
                <h3 className="projects__card-title">Additional case studies</h3>
                <p className="projects__placeholder">
                  Content needed: 2 to 4 additional project case studies with problem, key
                  decisions, screenshots, and links.
                </p>
              </GlassCard>
            </li>
          </ul>
        )}
      </div>
    </section>
  )
}
