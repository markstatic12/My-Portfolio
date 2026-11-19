import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildSmoothedRouteSamples,
  CAMERA_SMOOTHING_RATE,
  evaluateRoute,
  getMapCards,
  getMapRoute,
  getMapScrollVh,
  getMapWorld,
} from '../../data/mapContent'
import BackgroundScene from '../background/BackgroundScene'
import MapModal from './MapModal'
import './map-section.css'

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v)
const EPISODE_HASH_PREFIX = '#episode-'

function getEpisodeSlugFromHash(cards) {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash
  if (!hash.startsWith(EPISODE_HASH_PREFIX)) return null
  const slug = hash.slice(EPISODE_HASH_PREFIX.length)
  return cards.some((c) => c.kind === 'match' && c.episodeSlug === slug) ? slug : null
}

export default function MapSection({
  reducedMotion = false,
  standardView = false,
  onActiveNavChange,
}) {
  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.connection && navigator.connection.saveData)
  const useStandardView = standardView || reducedMotion || saveData

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  )

  const world = useMemo(() => getMapWorld(isMobile), [isMobile])
  const scrollVh = useMemo(() => getMapScrollVh(isMobile), [isMobile])
  const route = useMemo(() => getMapRoute(isMobile), [isMobile])
  const routeSamples = useMemo(() => buildSmoothedRouteSamples(route), [route])
  const cards = useMemo(() => getMapCards(isMobile), [isMobile])

  const [activeCardId, setActiveCardId] = useState('about')
  const [hintDismissed, setHintDismissed] = useState(false)
  const [activeTool, setActiveTool] = useState(null)
  const [modalState, setModalState] = useState(() => {
    const slug = getEpisodeSlugFromHash(getMapCards(false))
    return slug ? { kind: 'match', episodeSlug: slug } : null
  })
  const [debugState, setDebugState] = useState(null)

  const isDebug =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('debug') === '1'

  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const worldRef = useRef(null)
  const farRef = useRef(null)
  const minimapRef = useRef(null)
  const minimapDotRef = useRef(null)
  const triggerElRef = useRef(null)

  const routeSvgPoints = useMemo(
    () => routeSamples.map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`).join(' '),
    [routeSamples]
  )

  const geomRef = useRef({
    sectionTop: 0,
    travelDistance: 1,
    vwPx: 10,
    vhPx: 8,
    minimapW: 96,
    minimapH: 133,
    lastHeight: 0,
  })

  const activeCardIdRef = useRef(activeCardId)
  const hintDismissedRef = useRef(hintDismissed)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const onChange = () => setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const scrollToProgress = useCallback(
    (progress, behavior = 'smooth') => {
      if (useStandardView) return
      const { sectionTop, travelDistance } = geomRef.current
      const targetY = sectionTop + clamp(progress, 0, 1) * travelDistance
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? 'auto' : behavior,
      })
    },
    [reducedMotion, useStandardView]
  )

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash
      const episodeSlug = getEpisodeSlugFromHash(cards)
      if (episodeSlug) {
        const matchedCard = cards.find((c) => c.kind === 'match' && c.episodeSlug === episodeSlug)
        if (matchedCard) {
          if (useStandardView) {
            document.getElementById(matchedCard.hash.replace('#', ''))?.scrollIntoView({
              behavior: 'auto',
            })
          } else {
            scrollToProgress(matchedCard.progress, 'auto')
          }
        }
        setModalState({ kind: 'match', episodeSlug })
        return
      }

      setModalState((prev) => (prev?.kind === 'match' ? null : prev))

      if (!hash || hash === '#home' || hash === '#contact') return
      const matched = cards.find((c) => c.hash === hash)
      if (matched) {
        if (useStandardView) {
          document.getElementById(matched.hash.replace('#', ''))?.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
          })
        } else {
          scrollToProgress(matched.progress, 'smooth')
        }
      }
    }

    const timer = window.setTimeout(syncFromHash, 80)
    window.addEventListener('hashchange', syncFromHash)
    window.addEventListener('popstate', syncFromHash)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', syncFromHash)
      window.removeEventListener('popstate', syncFromHash)
    }
  }, [cards, reducedMotion, scrollToProgress, useStandardView])

  useEffect(() => {
    if (useStandardView) return undefined
    const section = sectionRef.current
    const stage = stageRef.current
    const worldEl = worldRef.current
    const farEl = farRef.current
    if (!section || !stage || !worldEl || !farEl) return undefined

    let rafId = 0
    let lastTime = 0
    let targetP = 0
    const initialPt = evaluateRoute(routeSamples, 0)
    let camX = initialPt[0]
    let camY = initialPt[1]

    const measure = (force = false) => {
      const nextH = stage.clientHeight || window.innerHeight
      if (!force && geomRef.current.lastHeight > 0 && Math.abs(nextH - geomRef.current.lastHeight) < 60) {
        geomRef.current.vwPx = window.innerWidth / 100
        geomRef.current.sectionTop = section.getBoundingClientRect().top + window.scrollY
        return
      }
      geomRef.current.lastHeight = nextH
      geomRef.current.vwPx = window.innerWidth / 100
      geomRef.current.vhPx = nextH / 100
      geomRef.current.sectionTop = section.getBoundingClientRect().top + window.scrollY
      geomRef.current.travelDistance = Math.max(1, section.offsetHeight - nextH)
      if (minimapRef.current) {
        geomRef.current.minimapW = minimapRef.current.clientWidth || 96
        geomRef.current.minimapH = minimapRef.current.clientHeight || 133
      }
    }

    const applyCamera = (x, y, p) => {
      const { vwPx, vhPx, minimapW, minimapH } = geomRef.current
      const tx = -(x - 50) * vwPx
      const ty = -(y - 50) * vhPx
      worldEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`
      farEl.style.transform = `translate3d(${(tx * 0.6).toFixed(2)}px, ${(ty * 0.6).toFixed(2)}px, 0)`

      if (minimapDotRef.current) {
        const dotX = (x / world.widthVw) * minimapW
        const dotY = (y / world.heightVh) * minimapH
        minimapDotRef.current.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%)`
      }

      if (p > 0.025 && !hintDismissedRef.current) {
        hintDismissedRef.current = true
        setHintDismissed(true)
      }

      let nearest = cards[0]
      let bestDist = Infinity
      for (let i = 0; i < cards.length; i += 1) {
        const dx = cards[i].coords[0] - x
        const dy = cards[i].coords[1] - y
        const d = dx * dx + dy * dy
        if (d < bestDist) {
          bestDist = d
          nearest = cards[i]
        }
      }
      if (nearest && nearest.id !== activeCardIdRef.current) {
        activeCardIdRef.current = nearest.id
        setActiveCardId(nearest.id)
        if (nearest.navLabel) {
          onActiveNavChange?.(nearest.navLabel)
        }
      }

      if (isDebug) {
        setDebugState({
          p: p.toFixed(3),
          camX: x.toFixed(1),
          camY: y.toFixed(1),
          activeCard: nearest?.title ?? '—',
        })
      }
    }

    const readProgress = () => {
      const { sectionTop, travelDistance } = geomRef.current
      return clamp((window.scrollY - sectionTop) / travelDistance, 0, 1)
    }

    const step = (now) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016
      lastTime = now
      const [tx, ty] = evaluateRoute(routeSamples, targetP)

      if (reducedMotion) {
        camX = tx
        camY = ty
        applyCamera(camX, camY, targetP)
        rafId = 0
        lastTime = 0
        return
      }

      const alpha = 1 - Math.exp(-dt * CAMERA_SMOOTHING_RATE)
      camX += (tx - camX) * alpha
      camY += (ty - camY) * alpha
      applyCamera(camX, camY, targetP)

      if (Math.hypot(tx - camX, ty - camY) > 0.04) {
        rafId = requestAnimationFrame(step)
      } else {
        camX = tx
        camY = ty
        applyCamera(camX, camY, targetP)
        rafId = 0
        lastTime = 0
      }
    }

    const onScroll = () => {
      targetP = readProgress()
      const { sectionTop, travelDistance, vhPx } = geomRef.current
      const viewTop = window.scrollY
      const viewBottom = viewTop + vhPx * 100
      const sectionBottom = sectionTop + travelDistance + vhPx * 100
      const isOnScreen = viewBottom >= sectionTop && viewTop <= sectionBottom

      if (!isOnScreen) return
      if (reducedMotion) {
        const [tx, ty] = evaluateRoute(routeSamples, targetP)
        camX = tx
        camY = ty
        applyCamera(camX, camY, targetP)
        return
      }
      if (!rafId) {
        lastTime = 0
        rafId = requestAnimationFrame(step)
      }
    }

    const onResize = () => {
      measure(false)
      targetP = readProgress()
      const [tx, ty] = evaluateRoute(routeSamples, targetP)
      camX = tx
      camY = ty
      applyCamera(camX, camY, targetP)
    }

    measure(true)
    targetP = readProgress()
    const [startX, startY] = evaluateRoute(routeSamples, targetP)
    camX = startX
    camY = startY
    applyCamera(camX, camY, targetP)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    const ro = new ResizeObserver(onResize)
    ro.observe(section)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
    }
  }, [
    cards,
    isDebug,
    onActiveNavChange,
    reducedMotion,
    routeSamples,
    useStandardView,
    world.heightVh,
    world.widthVw,
  ])

  const handleCardClick = (card, event) => {
    if (!card.hasModal) {
      const contactEl = document.getElementById('contact')
      contactEl?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
      window.setTimeout(() => {
        document.getElementById('invite-name')?.focus({ preventScroll: true })
      }, reducedMotion ? 0 : 420)
      return
    }

    triggerElRef.current = event.currentTarget
    if (card.kind === 'match' && card.episodeSlug) {
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', `${EPISODE_HASH_PREFIX}${card.episodeSlug}`)
      }
      setModalState({ kind: 'match', episodeSlug: card.episodeSlug })
    } else {
      setModalState({ kind: card.kind })
    }
  }

  const handleCloseModal = useCallback(() => {
    if (modalState?.kind === 'match' && typeof window !== 'undefined') {
      if (window.location.hash.startsWith(EPISODE_HASH_PREFIX)) {
        window.history.pushState(null, '', '#matches')
      }
    }
    setModalState(null)
    requestAnimationFrame(() => {
      triggerElRef.current?.focus({ preventScroll: true })
    })
  }, [modalState?.kind])

  const handleSelectEpisodeInModal = useCallback((slug) => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `${EPISODE_HASH_PREFIX}${slug}`)
    }
    setModalState({ kind: 'match', episodeSlug: slug })
  }, [])

  if (useStandardView) {
    return (
      <section
        ref={sectionRef}
        id="projects"
        className="map-standard"
        aria-labelledby="map-section-heading"
      >
        <div className="map-standard__inner">
          <div className="map-standard__header">
            <p className="map-standard__eyebrow">Route Overview</p>
            <h2 id="map-section-heading" className="map-standard__title">
              Explore the Portfolio.
            </h2>
          </div>

          {activeTool && (
            <div className="map-standard__filter" role="status" aria-live="polite">
              <span>
                Loadout filter: <strong>{activeTool}</strong>
              </span>
              <button
                type="button"
                className="map-filter-chip__reset"
                onClick={() => setActiveTool(null)}
              >
                Reset
              </button>
            </div>
          )}

          <div className="map-standard__list">
            {cards.map((card) => {
              const isMatch = card.kind === 'match'
              const matchesTool = activeTool && isMatch && card.stack?.includes(activeTool)
              const dimmedByFilter = activeTool && isMatch && !matchesTool

              return (
                <button
                  key={card.id}
                  type="button"
                  id={card.hash.replace('#', '')}
                  className={`map-card map-card--stacked${
                    matchesTool ? ' map-card--filter-match' : ''
                  }${dimmedByFilter ? ' map-card--filter-dim' : ''}`}
                  aria-haspopup={card.hasModal ? 'dialog' : undefined}
                  aria-label={
                    card.hasModal ? `Open details: ${card.title}` : `Jump to ${card.title}`
                  }
                  onClick={(event) => handleCardClick(card, event)}
                >
                  <span className="map-card__bracket map-card__bracket--tl" aria-hidden="true" />
                  <span className="map-card__bracket map-card__bracket--br" aria-hidden="true" />
                  <span className="map-card__tag">{card.tag}</span>
                  <span className="map-card__title">{card.title}</span>
                  <span className="map-card__summary">{card.summary}</span>
                </button>
              )
            })}
          </div>
        </div>

        <MapModal
          modalState={modalState}
          activeTool={activeTool}
          onSelectTool={setActiveTool}
          onClose={handleCloseModal}
          onSelectEpisode={handleSelectEpisodeInModal}
          reducedMotion={reducedMotion}
        />
      </section>
    )
  }

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="map-travel"
      style={{ height: `${scrollVh}svh` }}
      aria-labelledby="map-section-heading"
    >
      <h2 id="map-section-heading" className="sr-only">
        Map
      </h2>

      <div ref={stageRef} className="map-travel__stage">
        <div
          ref={farRef}
          className="map-travel__far"
          style={{ width: `${world.widthVw}vw`, height: `${world.heightVh}vh` }}
          aria-hidden="true"
        >
          <BackgroundScene variant="embedded" reducedMotion={reducedMotion} />
        </div>

        <div
          ref={worldRef}
          className="map-travel__world"
          style={{ width: `${world.widthVw}vw`, height: `${world.heightVh}vh` }}
        >
          <svg
            className="map-travel__route"
            viewBox={`0 0 ${world.widthVw} ${world.heightVh}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              points={routeSvgPoints}
              fill="none"
              stroke="var(--cool)"
              strokeWidth="2.5"
              strokeDasharray="8 8"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              opacity="0.72"
            />
          </svg>

          {cards.map((card) => {
            const isActive = card.id === activeCardId
            const isMatch = card.kind === 'match'
            const matchesTool = activeTool && isMatch && card.stack?.includes(activeTool)
            const dimmedByFilter = activeTool && isMatch && !matchesTool

            return (
              <button
                key={card.id}
                type="button"
                id={card.hash.replace('#', '')}
                className={`map-card${isActive ? ' map-card--active' : ''}${
                  matchesTool ? ' map-card--filter-match' : ''
                }${dimmedByFilter ? ' map-card--filter-dim' : ''}`}
                style={{ left: `${card.coords[0]}vw`, top: `${card.coords[1]}vh` }}
                aria-haspopup={card.hasModal ? 'dialog' : undefined}
                aria-label={
                  card.hasModal ? `Open details: ${card.title}` : `Jump to ${card.title}`
                }
                onFocus={() => scrollToProgress(card.progress, 'auto')}
                onClick={(event) => handleCardClick(card, event)}
              >
                <span className="map-card__bracket map-card__bracket--tl" aria-hidden="true" />
                <span className="map-card__bracket map-card__bracket--br" aria-hidden="true" />
                <span className="map-card__tag">{card.tag}</span>
                <span className="map-card__title">{card.title}</span>
                <span className="map-card__summary">{card.summary}</span>
              </button>
            )
          })}
        </div>

        {activeTool && (
          <div className="map-filter-chip" role="status" aria-live="polite">
            <span>
              Loadout filter: <strong>{activeTool}</strong>
            </span>
            <button
              type="button"
              className="map-filter-chip__reset"
              onClick={() => setActiveTool(null)}
            >
              Reset
            </button>
          </div>
        )}

        <p className={`map-travel__hint${hintDismissed ? ' map-travel__hint--hidden' : ''}`}>
          Scroll to travel. Click a card for details.
        </p>

        <nav ref={minimapRef} className="map-minimap" aria-label="Map navigation">
          <svg
            className="map-minimap__svg"
            viewBox={`0 0 ${world.widthVw} ${world.heightVh}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              points={routeSvgPoints}
              fill="none"
              stroke="var(--cool)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
              opacity="0.65"
            />
          </svg>

          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              className={`map-minimap__diamond${
                card.id === activeCardId ? ' map-minimap__diamond--active' : ''
              }`}
              style={{
                left: `${(card.coords[0] / world.widthVw) * 100}%`,
                top: `${(card.coords[1] / world.heightVh) * 100}%`,
              }}
              aria-label={`Jump to ${card.title}`}
              onClick={() => scrollToProgress(card.progress, 'smooth')}
            />
          ))}

          <span ref={minimapDotRef} className="map-minimap__camera" aria-hidden="true" />
        </nav>

        {isDebug && debugState && (
          <aside className="map-debug" aria-label="Map debug readout">
            <div>p: {debugState.p}</div>
            <div>
              cam: ({debugState.camX}vw, {debugState.camY}vh)
            </div>
            <div>active: {debugState.activeCard}</div>
            <div>reduced: {String(reducedMotion)}</div>
            <div>standard: {String(standardView)}</div>
          </aside>
        )}
      </div>

      <MapModal
        modalState={modalState}
        activeTool={activeTool}
        onSelectTool={setActiveTool}
        onClose={handleCloseModal}
        onSelectEpisode={handleSelectEpisodeInModal}
        reducedMotion={reducedMotion}
      />
    </section>
  )
}
