import { useCallback, useEffect, useState } from 'react'
import { Crosshair, Layers, MapPin } from 'lucide-react'
import { projectEpisodes } from '../../data/projectsContent'
import EpisodePage from '../projects/EpisodePage'
import './map-section.css'

const EPISODE_HASH_PREFIX = '#episode-'

const EPISODE_PIN_COORDS = [
  { x: 24, y: 34, sector: 'A-SITE // CORE' },
  { x: 56, y: 54, sector: 'MID // CONNECTOR' },
  { x: 78, y: 32, sector: 'B-SITE // ARCHIVE' },
]

const STANDBY_SECTORS = [
  { id: 'armory', label: 'Armory', tag: 'Standby', x: 76, y: 74 },
  { id: 'player-card', label: 'Player Card', tag: 'Standby', x: 22, y: 76 },
]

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

export default function MapSection({ reducedMotion = false }) {
  const visibleEpisodes = getVisibleEpisodes()
  const [selectedSlug, setSelectedSlug] = useState(() => getSlugFromHash(visibleEpisodes))
  const [focusedEpisodeId, setFocusedEpisodeId] = useState(
    () => visibleEpisodes[0]?.id ?? null
  )

  const runTransition = useCallback(
    (updateFn) => {
      if (
        typeof document !== 'undefined' &&
        'startViewTransition' in document &&
        !reducedMotion
      ) {
        document.startViewTransition(updateFn)
      } else {
        updateFn()
      }
    },
    [reducedMotion]
  )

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

  const openEpisode = (slug) => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `${EPISODE_HASH_PREFIX}${slug}`)
    }
    runTransition(() => {
      setSelectedSlug(slug)
    })
    if (typeof document !== 'undefined') {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'auto' })
    }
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

  const activeIndex = visibleEpisodes.findIndex((ep) => ep.slug === selectedSlug)
  const activeEpisode = activeIndex >= 0 ? visibleEpisodes[activeIndex] : null
  const nextEpisode =
    activeIndex >= 0 && visibleEpisodes.length > 1
      ? visibleEpisodes[(activeIndex + 1) % visibleEpisodes.length]
      : null

  const previewEpisode =
    visibleEpisodes.find((ep) => ep.id === focusedEpisodeId) ?? visibleEpisodes[0] ?? null
  const previewIndex = visibleEpisodes.findIndex((ep) => ep.id === previewEpisode?.id)
  const previewPin = EPISODE_PIN_COORDS[previewIndex >= 0 ? previewIndex % EPISODE_PIN_COORDS.length : 0]

  return (
    <section className="map-section" id="projects" aria-labelledby="map-section-title">
      <div className="map-section__inner">
        <div className="map-section__header">
          <p className="map-section__eyebrow">Tactical Map // CIT-U Sector</p>
          <h2 id="map-section-title" className="map-section__title">
            Match History &amp; Recon Map.
          </h2>
          <p className="map-section__lead">
            Select a sector pin on the tactical map to inspect the build briefing, then open the
            episode to run the Recon blueprint scan.
          </p>
        </div>

        {activeEpisode ? (
          <EpisodePage
            episode={activeEpisode}
            nextEpisode={nextEpisode}
            onBack={closeEpisode}
            onSelectEpisode={openEpisode}
          />
        ) : (
          <div className="map-board">
            <div className="map-board__canvas" role="region" aria-label="Interactive CIT-U tactical map">
              <div className="map-board__topbar" aria-hidden="true">
                <span className="map-board__coord">MAP: CIT-U_CAMPUS</span>
                <span className="map-board__status">
                  <span className="map-board__status-dot" />
                  A-SITE ACTIVE // PROJECTS
                </span>
              </div>

              <svg
                className="map-board__svg"
                viewBox="0 0 800 500"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <pattern id="tactical-board-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M40 0H0v40" stroke="rgba(236,232,225,0.08)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="800" height="500" fill="url(#tactical-board-grid)" />
                <g stroke="rgba(236,232,225,0.24)" strokeWidth="1.4">
                  <polygon points="80,70 280,70 310,160 220,210 80,210" />
                  <polygon points="350,65 560,65 560,165 440,195 365,165" />
                  <polygon points="600,85 735,85 735,235 620,235 600,160" />
                  <polygon points="105,270 275,250 315,405 140,435" />
                  <polygon points="365,245 530,245 545,355 435,390 350,335" />
                  <polygon points="575,285 725,270 725,435 595,435" />
                  <polyline points="310,160 350,160 350,245" strokeDasharray="5 5" />
                  <polyline points="560,165 600,165 600,285" strokeDasharray="5 5" />
                </g>
                <g fill="rgba(63,209,196,0.55)" fontFamily="monospace" fontSize="11">
                  <text x="102" y="102">A-SITE // MATCH HISTORY</text>
                  <text x="382" y="315">MID SECTOR</text>
                  <text x="615" y="114">B-SITE</text>
                </g>
              </svg>

              {STANDBY_SECTORS.map((sector) => (
                <div
                  key={sector.id}
                  className="map-pin map-pin--standby"
                  style={{ left: `${sector.x}%`, top: `${sector.y}%` }}
                  aria-hidden="true"
                >
                  <span className="map-pin__marker" />
                  <span className="map-pin__text">
                    {sector.label} · {sector.tag}
                  </span>
                </div>
              ))}

              {visibleEpisodes.map((episode, index) => {
                const coords = EPISODE_PIN_COORDS[index % EPISODE_PIN_COORDS.length]
                const isSelected = previewEpisode?.id === episode.id
                return (
                  <button
                    key={episode.id}
                    type="button"
                    className={`map-pin map-pin--episode${isSelected ? ' map-pin--active' : ''}`}
                    style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                    aria-pressed={isSelected}
                    onClick={() => setFocusedEpisodeId(episode.id)}
                  >
                    <span className="map-pin__icon" aria-hidden="true">
                      <MapPin size={14} />
                    </span>
                    <span className="map-pin__meta">
                      <span className="map-pin__ep">{episode.episodeLabel}</span>
                      <span className="map-pin__name">{episode.title}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            {previewEpisode && (
              <aside className="map-briefing" aria-label="Selected sector briefing">
                <div className="map-briefing__header">
                  <span className="map-briefing__sector">{previewPin.sector}</span>
                  <span className="map-briefing__ep">
                    {previewEpisode.episodeLabel}
                    {import.meta.env.DEV && previewEpisode.status === 'draft' ? ' · Draft' : ''}
                  </span>
                </div>

                <h3 className="map-briefing__title">{previewEpisode.title}</h3>
                <p className="map-briefing__summary">{previewEpisode.summary}</p>

                <dl className="map-briefing__meta">
                  <div>
                    <dt>Role</dt>
                    <dd>{previewEpisode.role}</dd>
                  </div>
                  <div>
                    <dt>Timeframe</dt>
                    <dd>{previewEpisode.timeframe}</dd>
                  </div>
                </dl>

                <div className="map-briefing__stack" aria-label="Technologies used">
                  {previewEpisode.stack.map((tech) => (
                    <span className="map-briefing__tag" key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="map-briefing__actions">
                  <button
                    type="button"
                    className="map-briefing__cta"
                    onClick={() => openEpisode(previewEpisode.slug)}
                  >
                    <Crosshair size={16} aria-hidden="true" />
                    <span>Open Recon &amp; Case Study</span>
                  </button>

                  {visibleEpisodes.length > 1 && (
                    <div className="map-briefing__switcher" role="group" aria-label="Switch episode">
                      {visibleEpisodes.map((ep) => (
                        <button
                          key={ep.id}
                          type="button"
                          className={`map-briefing__chip${
                            ep.id === previewEpisode.id ? ' map-briefing__chip--active' : ''
                          }`}
                          aria-pressed={ep.id === previewEpisode.id}
                          onClick={() => setFocusedEpisodeId(ep.id)}
                        >
                          <Layers size={13} aria-hidden="true" />
                          <span>{ep.episodeLabel}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
