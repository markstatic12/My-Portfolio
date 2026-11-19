import { useCallback, useEffect, useState } from 'react'
import { projectEpisodes } from '../../data/projectsContent'
import RoundPanel from '../round/RoundPanel'
import EpisodePage from './EpisodePage'
import ReplayScrub from './ReplayScrub'
import './projects.css'

const EPISODE_HASH_PREFIX = '#episode-'

function getVisibleEpisodes() {
  return import.meta.env.PROD
    ? projectEpisodes.filter((ep) => ep.status === 'published')
    : projectEpisodes
}

function getSlugFromHash(episodes) {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash
  if (!hash.startsWith(EPISODE_HASH_PREFIX)) return null
  const slug = hash.slice(EPISODE_HASH_PREFIX.length)
  return episodes.some((ep) => ep.slug === slug) ? slug : null
}

export default function ProjectsSection({ activeTool = null, onClearTool }) {
  const visibleEpisodes = getVisibleEpisodes()
  const [selectedSlug, setSelectedSlug] = useState(() => getSlugFromHash(visibleEpisodes))

  const runTransition = useCallback((updateFn) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (typeof document !== 'undefined' && 'startViewTransition' in document && !prefersReduced) {
      document.startViewTransition(updateFn)
    } else {
      updateFn()
    }
  }, [])

  useEffect(() => {
    const handleHashChange = () => {
      const nextSlug = getSlugFromHash(visibleEpisodes)
      runTransition(() => {
        setSelectedSlug(nextSlug)
      })
    }

    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('popstate', handleHashChange)
    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('popstate', handleHashChange)
    }
  }, [runTransition, visibleEpisodes])

  useEffect(() => {
    if (selectedSlug && typeof document !== 'undefined') {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'auto' })
    }
  }, [selectedSlug])

  const openEpisode = (slug) => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `${EPISODE_HASH_PREFIX}${slug}`)
    }
    runTransition(() => {
      setSelectedSlug(slug)
    })
  }

  const closeEpisode = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '#projects')
    }
    runTransition(() => {
      setSelectedSlug(null)
    })
    if (typeof document !== 'undefined') {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'auto' })
    }
  }

  const filteredEpisodes = activeTool
    ? visibleEpisodes.filter(
        (ep) => ep.status === 'published' && ep.stack.includes(activeTool)
      )
    : visibleEpisodes

  const activeIndex = visibleEpisodes.findIndex((ep) => ep.slug === selectedSlug)
  const activeEpisode = activeIndex >= 0 ? visibleEpisodes[activeIndex] : null
  const nextEpisode =
    activeIndex >= 0 && visibleEpisodes.length > 1
      ? visibleEpisodes[(activeIndex + 1) % visibleEpisodes.length]
      : null

  return (
    <section className="projects-section" id="projects" aria-labelledby="projects-title">
      <div className="projects-section__inner">
        <div className="projects-section__header">
          <p className="projects-section__label">Match history</p>
          <h2 id="projects-title">Selected episodes and match recaps.</h2>
          <p>
            Each build is documented as an episode—open any case study to inspect the blueprint
            layer, architecture decisions, and outcomes.
          </p>
        </div>

        {activeTool && !activeEpisode && (
          <div className="projects-filter-bar" role="status" aria-live="polite">
            <span>
              Filtered by loadout tool: <strong>{activeTool}</strong> ({filteredEpisodes.length}{' '}
              {filteredEpisodes.length === 1 ? 'episode' : 'episodes'})
            </span>
            <button type="button" className="projects-filter-reset" onClick={onClearTool}>
              Reset filter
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
          <>
            {!activeTool && (
              <ReplayScrub
                episode={visibleEpisodes.find((ep) => ep.status === 'published') ?? null}
              />
            )}
            <div className="episodes-grid focus-dim-group" aria-label="Project episodes">
            {filteredEpisodes.map((episode, index) => {
              const nextEp =
                filteredEpisodes.length > 1
                  ? filteredEpisodes[(index + 1) % filteredEpisodes.length]
                  : null
              return (
                <RoundPanel
                  as="article"
                  id={`match-${episode.slug}`}
                  label={episode.title}
                  extra="Locked on: open episode to inspect the Recon scan."
                  className="episode-card focus-dim-item"
                  key={episode.id}
                >
                  <div
                    className="episode-card__thumb"
                    style={{ viewTransitionName: `episode-hero-${episode.id}` }}
                  >
                    {episode.hero.src ? (
                      <img
                        src={episode.hero.src}
                        alt={episode.hero.alt}
                        width={640}
                        height={400}
                        loading="lazy"
                      />
                    ) : (
                      <div className="episode-card__placeholder">
                        Screenshot pending
                      </div>
                    )}
                  </div>

                  <div className="episode-card__body">
                    <div className="episode-card__ep-row">
                      <p className="episode-card__ep">{episode.episodeLabel}</p>
                      {import.meta.env.DEV && episode.status === 'draft' && (
                        <span className="episode-card__draft">Draft</span>
                      )}
                    </div>
                    <h3 className="episode-card__title">{episode.title}</h3>
                    <p className="episode-card__synopsis">{episode.summary}</p>

                    <div className="episode-card__stack" aria-label="Technologies used">
                      {episode.stack.map((tech) => (
                        <span className="episode-card__tag" key={tech}>
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="episode-card__actions">
                      <button
                        type="button"
                        className="episode-card__open"
                        onClick={() => openEpisode(episode.slug)}
                      >
                        Open episode
                      </button>
                      {nextEp && (
                        <button
                          type="button"
                          className="episode-card__next"
                          onClick={() => openEpisode(nextEp.slug)}
                          aria-label={`Jump to next episode: ${nextEp.episodeLabel}`}
                        >
                          Next: {nextEp.episodeLabel}
                        </button>
                      )}
                    </div>
                  </div>
                </RoundPanel>
              )
            })}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
