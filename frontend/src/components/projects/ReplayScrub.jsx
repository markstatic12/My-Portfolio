import { useEffect, useRef, useState } from 'react'
import { useRound } from '../round/roundContext'
import './replay-scrub.css'

const STAGES = [
  { id: 'wireframe', label: '01 Wireframe' },
  { id: 'tokens', label: '02 Tokens & components' },
  { id: 'final', label: '03 Final UI' },
  { id: 'code', label: '04 Code structure' },
]

export default function ReplayScrub({ episode }) {
  const { enabled } = useRound()
  const containerRef = useRef(null)
  const [stageIndex, setStageIndex] = useState(0)

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const isStatic = !enabled || prefersReduced

  useEffect(() => {
    if (isStatic) return undefined

    let rafId = 0
    const evaluate = () => {
      rafId = 0
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable))
      const next = Math.min(3, Math.floor(progress * 4))
      setStageIndex((prev) => (prev === next ? prev : next))
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(evaluate)
    }

    evaluate()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [isStatic])

  if (!episode) return null

  const renderStageBody = (idx) => {
    if (idx === 0) {
      const spacingNote = episode.annotations?.[1]
      return (
        <div className="replay-scrub__wireframe">
          <div>16:10 layout grid // {episode.title}</div>
          <div className="replay-scrub__wireframe-grid">
            <div className="replay-scrub__wireframe-box">
              {spacingNote ? `${spacingNote.title}: ${spacingNote.detail}` : 'Layout wireframe'}
            </div>
            <div className="replay-scrub__wireframe-box">
              Stack: {episode.stack.join(' / ')}
            </div>
          </div>
        </div>
      )
    }

    if (idx === 1) {
      const colorAnn = episode.annotations?.[0]
      const compAnn = episode.annotations?.[2]
      return (
        <div className="replay-scrub__tokens-grid">
          {colorAnn && (
            <div className="replay-scrub__token-card">
              <h4>{colorAnn.title}</h4>
              <p>{colorAnn.detail}</p>
            </div>
          )}
          {compAnn && (
            <div className="replay-scrub__token-card">
              <h4>{compAnn.title}</h4>
              <p>{compAnn.detail}</p>
            </div>
          )}
        </div>
      )
    }

    if (idx === 2) {
      return (
        <div className="replay-scrub__final">
          {episode.hero?.src && (
            <img
              src={episode.hero.src}
              alt={episode.hero.alt}
              width={440}
              height={275}
              loading="lazy"
            />
          )}
          <div>
            <h4>{episode.title}</h4>
            <p>{episode.summary}</p>
            <p>{episode.outcome}</p>
          </div>
        </div>
      )
    }

    return (
      <ol className="replay-scrub__code-list">
        {episode.process.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    )
  }

  return (
    <>
      <div
        ref={containerRef}
        className={`replay-scrub${isStatic ? ' replay-scrub--static' : ''}`}
        aria-label="Featured episode replay scrub"
      >
        <div className="replay-scrub__sticky">
          <div className="replay-scrub__topbar">
            <div className="replay-scrub__meta">
              <p className="replay-scrub__eyebrow">Replay scrub // {episode.episodeLabel}</p>
              <h3 className="replay-scrub__stage-label">
                {isStatic ? 'All 4 build stages' : STAGES[stageIndex].label}
              </h3>
            </div>

            {!isStatic && (
              <a className="replay-scrub__skip" href="#replay-after">
                Skip replay
              </a>
            )}
          </div>

          {!isStatic && (
            <div className="replay-scrub__ticks" role="tablist" aria-label="Replay stages">
              {STAGES.map((stage, idx) => (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={stageIndex === idx}
                  className={`replay-scrub__tick${
                    stageIndex === idx ? ' replay-scrub__tick--active' : ''
                  }`}
                  onClick={() => setStageIndex(idx)}
                >
                  <span className="replay-scrub__tick-bar" aria-hidden="true" />
                  <span>{stage.label}</span>
                </button>
              ))}
            </div>
          )}

          {isStatic ? (
            <div className="replay-scrub__stacked-list">
              {STAGES.map((stage, idx) => (
                <div className="replay-scrub__stage" key={stage.id}>
                  <p className="replay-scrub__eyebrow" style={{ marginBottom: '10px' }}>
                    {stage.label}
                  </p>
                  {renderStageBody(idx)}
                </div>
              ))}
            </div>
          ) : (
            <div className="replay-scrub__stage" role="tabpanel">
              {renderStageBody(stageIndex)}
            </div>
          )}
        </div>
      </div>
      <div id="replay-after" className="replay-scrub__anchor" />
    </>
  )
}
