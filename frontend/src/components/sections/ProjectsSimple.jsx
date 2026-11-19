import { useCallback, useEffect, useMemo, useState } from 'react'
import { Crosshair } from 'lucide-react'
import { projectEpisodes } from '../../data/projectsContent'
import EpisodePage from '../projects/EpisodePage'
import '../projects/projects.css'
import './sections-simple.css'

const EPISODE_HASH_PREFIX = '#episode-'

function getSlugFromHash(episodes) {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash
  if (!hash.startsWith(EPISODE_HASH_PREFIX)) return null
  const slug = hash.slice(EPISODE_HASH_PREFIX.length)
  return episodes.some((ep) => ep.slug === slug) ? slug : null
}

export default function ProjectsSimple({
  activeTool = null,
  onClearTool,
  reducedMotion = false,
}) {
  const visibleEpisodes = useMemo(
    () =>
      import.meta.env.PROD
        ? projectEpisodes.filter((ep) => ep.status === 'published')
        : projectEpisodes,
    []
  )

  const [selectedSlug, setSelectedSlug] = useState(() => getSlugFromHash(visibleEpisodes))

  const runTransition = useCallback(
    (fn) => {
      if (typeof document !== 'undefined' && 'startViewTransition' in document && !reducedMotion) {
        document.startViewTransition(fn)
      } else {
        fn()
      }
    },
    [reducedMotion]
  )

  useEffect(() => {
    const syncHash = () => {
      const nextSlug = getSlugFromHash(visibleEpisodes)
      runTransition(() => {
        setSelectedSlug(nextSlug)
      })
    }
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [runTransition, visibleEpisodes])

  const openEpisode = (slug) => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `${EPISODE_HASH_PREFIX}${slug}`)
    }
    runTransition(() => setSelectedSlug(slug))
    document.getElementById('projects')?.scrollIntoView({ behavior: 'auto' })
  }

  const closeEpisode = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '#projects')
    }
    runTransition(() => setSelectedSlug(null))
    document.getElementById('projects')?.scrollIntoView({ behavior: 'auto' })
  }

  const filteredEpisodes = activeTool
    ? visibleEpisodes.filter((ep) => ep.status === 'published' && ep.stack.includes(activeTool))
    : visibleEpisodes

  const activeIndex = visibleEpisodes.findIndex((ep) => ep.slug === selectedSlug)
  const activeEpisode = activeIndex >= 0 ? visibleEpisodes[activeIndex] : null
  const nextEpisode =
    activeIndex >= 0 && visibleEpisodes.length > 1
      ? visibleEpisodes[(activeIndex + 1) % visibleEpisodes.length]
      : null

  return (
    <section className="section-block" id="projects" aria-labelledby="projects-simple-title">
      <div className="section-block__inner">
        <header className="section-block__header">
          <p className="section-block__eyebrow">04 / Projects</p>
          <h2 id="projects-simple-title" className="section-block__title">
            Match History &amp; Recon
          </h2>
          <p className="section-block__lead">
            Open any build to inspect its architecture decisions, outcomes, and interactive Recon
            blueprint scan.
          </p>
        </header>

        {activeTool && !activeEpisode && (
          <div className="simple-filter-bar" role="status" aria-live="polite">
            <span>
              Filtered by tool: <strong>{activeTool}</strong> ({filteredEpisodes.length}{' '}
              {filteredEpisodes.length === 1 ? 'project' : 'projects'})
            </span>
            <button type="button" className="simple-filter-bar__reset" onClick={onClearTool}>
              Reset
            </button>
          </div>
        )}

        {activeEpisode ? (
          <EpisodePage
            episode={activeEpisode}
            nextEpisode={nextEpisode}
            onBack={closeEpisode}
            onSelectEpisode={openEpisode}
          />
        ) : (
          <div className="simple-grid simple-grid--2">
            {filteredEpisodes.map((ep) => (
              <article className="simple-card simple-project" key={ep.id}>
                <div className="simple-project__meta">
                  <span className="simple-project__label">{ep.episodeLabel}</span>
                  {import.meta.env.DEV && ep.status === 'draft' && (
                    <span className="simple-project__draft">Draft</span>
                  )}
                </div>

                <h3 className="simple-card__title">{ep.title}</h3>
                <p className="simple-card__desc">{ep.summary}</p>

                <div className="simple-pills" aria-label="Technologies used">
                  {ep.stack.map((tech) => (
                    <span key={tech} className="simple-pill simple-pill--static">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="simple-project__actions">
                  <button
                    type="button"
                    className="simple-project__cta"
                    onClick={() => openEpisode(ep.slug)}
                  >
                    <Crosshair size={15} aria-hidden="true" />
                    <span>Open Recon &amp; Case Study</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
