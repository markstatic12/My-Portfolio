import { useState } from 'react'
import { projectEpisodes } from '../../data/projectsContent'
import EpisodePage from './EpisodePage'
import './projects.css'

export default function ProjectsSection() {
  const [selectedId, setSelectedId] = useState(null)

  const transitionTo = (nextId) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (typeof document !== 'undefined' && 'startViewTransition' in document && !prefersReduced) {
      document.startViewTransition(() => {
        setSelectedId(nextId)
      })
    } else {
      setSelectedId(nextId)
    }
  }

  const activeIndex = projectEpisodes.findIndex((ep) => ep.id === selectedId)
  const activeEpisode = activeIndex >= 0 ? projectEpisodes[activeIndex] : null
  const nextEpisode =
    activeIndex >= 0 ? projectEpisodes[(activeIndex + 1) % projectEpisodes.length] : null

  return (
    <section className="projects-section" id="projects" aria-labelledby="projects-title">
      <div className="projects-section__inner">
        <div className="projects-section__header">
          <p className="projects-section__label">Projects</p>
          <h2 id="projects-title">Selected episodes and case studies.</h2>
          <p>
            Each build is documented as an episode—open any case study to inspect the blueprint
            layer, architecture decisions, and outcomes.
          </p>
        </div>

        {activeEpisode ? (
          <EpisodePage
            episode={activeEpisode}
            nextEpisode={nextEpisode}
            onBack={() => transitionTo(null)}
            onSelectEpisode={(id) => transitionTo(id)}
          />
        ) : (
          <div className="episodes-grid focus-dim-group" aria-label="Project episodes">
            {projectEpisodes.map((episode, index) => {
              const nextEp = projectEpisodes[(index + 1) % projectEpisodes.length]
              return (
                <article className="episode-card focus-dim-item" key={episode.id}>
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
                        TODO: 16:10 screenshot
                      </div>
                    )}
                  </div>

                  <div className="episode-card__body">
                    <p className="episode-card__ep">{episode.episodeLabel}</p>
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
                        onClick={() => transitionTo(episode.id)}
                      >
                        Open episode
                      </button>
                      <button
                        type="button"
                        className="episode-card__next"
                        onClick={() => transitionTo(nextEp.id)}
                        aria-label={`Jump to next episode: ${nextEp.episodeLabel}`}
                      >
                        Next: {nextEp.episodeLabel}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
