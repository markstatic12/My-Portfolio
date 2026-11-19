import { useEffect, useState } from 'react'
import BackgroundScene from '../background/BackgroundScene'
import ScrollExpand from '../ScrollExpand'
import './scroll-expand-hero.css'

function getResponsiveExpandConfig() {
  if (typeof window === 'undefined') {
    return { startWidth: 42, startHeight: 58, scrollDistance: 1.2 }
  }
  const isMobile = window.matchMedia('(max-width: 768px)').matches
  return isMobile
    ? { startWidth: 70, startHeight: 52, scrollDistance: 0.9 }
    : { startWidth: 42, startHeight: 58, scrollDistance: 1.2 }
}

export default function ScrollExpandHero({
  enabled = true,
  reducedMotion = false,
  orchestrate = false,
}) {
  const [config, setConfig] = useState(getResponsiveExpandConfig)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const update = () => setConfig(getResponsiveExpandConfig())
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const frameAccents = (
    <div className="se-frame-accents" aria-hidden="true">
      <span className="se-frame-accents__bracket se-frame-accents__bracket--tl" />
      <span className="se-frame-accents__bracket se-frame-accents__bracket--br" />
      <span className="se-frame-accents__ready">
        <span className="se-frame-accents__dot" />
        Ready
      </span>
    </div>
  )

  return (
    <section
      id="home"
      aria-label="Portfolio hero"
      className={`se-hero-section${orchestrate && !reducedMotion ? ' se-hero-section--entering' : ''}`}
    >
      <ScrollExpand
        src="/images/me-in-black.jpg"
        alt="Portrait of Mark Anton Ledesma Camoro"
        title="Avezero"
        scrollHint="Scroll to expand"
        useWindowScroll
        enabled={enabled}
        startWidth={config.startWidth}
        startHeight={config.startHeight}
        startRadius={0}
        endRadius={0}
        mediaZoom={1.15}
        scrollDistance={config.scrollDistance}
        holdDistance={0.35}
        smoothing={0.1}
        overlayScrim={0.45}
        mediaNode={
          <BackgroundScene
            variant="embedded"
            showMapLabel
            reducedMotion={reducedMotion}
          />
        }
        frameAccents={frameAccents}
      >
        <div className="se-hero__layout">
          <div className="se-hero__copy">
            <a className="se-hero__badge" href="#contact">
              <span className="se-hero__badge-dot" aria-hidden="true" />
              <span>Available for Internship</span>
            </a>

            <h1 className="se-hero__title">Mark Anton Ledesma Camoro</h1>
            <p className="se-hero__role">Frontend developer and UI/UX designer</p>
            <p className="se-hero__subcopy">
              4th-year IT student at CIT-U. I design the flow, build the interface, and connect it
              to the data.
            </p>

            <div className="se-hero__actions">
              <a className="se-hero__cta" href="#contact">
                Start a conversation
              </a>
            </div>
          </div>

          <div className="se-hero__card-wrap">
            <article className="se-agent-card" aria-label="Agent profile card">
              <div className="se-agent-card__media">
                <img
                  className="se-agent-card__img"
                  src="/images/me-in-black.jpg"
                  alt="Portrait of Mark Anton Ledesma Camoro"
                  width={1538}
                  height={2047}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <div className="se-agent-card__body">
                <span className="se-agent-card__ready">
                  <span className="se-agent-card__ready-dot" aria-hidden="true" />
                  Ready
                </span>
                <p className="se-agent-card__name">Avezero</p>
                <p className="se-agent-card__role">Frontend developer and UI/UX designer</p>
              </div>
            </article>
          </div>
        </div>
      </ScrollExpand>
    </section>
  )
}
