import { ArrowLeft, ArrowRight, ArrowUpRight, CornerUpLeft, MousePointer2 } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { certificates } from '../../data/certificatesContent'
import { experience } from '../../data/experienceContent'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import WebThreads from '../../components/WebThreads/WebThreads'
import { projectMedia } from '../../data/projectMedia'
import { projects } from '../../data/projectsContent'
import { journeyStore } from '../../scene3d/journeyStore'
import ProjectDialog from './ProjectDialog'
import './LaptopSite.css'

// What is on the laptop screen once the camera is inside: a clean dark
// header, a linear curved 3D panorama carousel of projects (the centered
// card opens its details and video pitch), a ribbon of the tools behind
// them, Certificates, Experience, and the way on to Contact.
// It is its own scroll container; scrolling on past its top returns to the
// room's Skills beat, past its bottom to Contact. The 3D laptop screen in
// the room draws the top of this page (scene3d/roomSkills3D.js): keep the
// two in step.
const PROJECTS_INDEX = 3
const EXPERIENCE_INDEX = 4
const EDGE_HOLD_MS = 280
// The gesture that brought the camera in can still be scrolling; it must
// not carry straight back out.
const OPEN_GUARD_MS = 900

const RIBBON = [...new Set(projects.flatMap((p) => p.stack))]

function Brackets() {
  return (
    <svg className="ls__brackets" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M1 6V1h5M14 1h5v5M19 14v5h-5M6 19H1v-5" />
    </svg>
  )
}

function SectionHead({ id, title, accent, count, action }) {
  return (
    <div className="ls__head">
      <h3 id={id} className="ls__head-title">
        <Brackets />
        <span>
          {title} <em>{accent}</em>
        </span>
        <span className="ls__count">{String(count).padStart(2, '0')}</span>
        <Brackets />
      </h3>
      {action && <div className="ls__head-action">{action}</div>}
    </div>
  )
}

function Ribbon() {
  const items = [...RIBBON, ...RIBBON]
  const track = (
    <span className="ls__band-track">
      {[0, 1].map((copy) => (
        <span key={copy} className="ls__band-set">
          {items.map((word, i) => (
            <span key={`${word}-${i}`} className="ls__band-item">
              {word}
              <span className="ls__diamond" />
            </span>
          ))}
        </span>
      ))}
    </span>
  )
  return (
    <div className="ls__ribbon" aria-hidden="true">
      <div className="ls__band ls__band--dark">{track}</div>
      <div className="ls__band ls__band--lime">{track}</div>
    </div>
  )
}

function BentoMediaVisual({ domain, project, imgPos = 'top center' }) {
  return (
    <span className="ls__bento-media" aria-hidden="true">
      <span className="ls__mock-pedestal">
        <span className="ls__mock-term-bar">
          <span className="ls__mock-dot" />
          <span className="ls__mock-dot" />
          <span className="ls__mock-dot" />
          <span className="ls__mock-term-url">{domain}</span>
        </span>
        <span className="ls__mock-shot">
          {project?.preview?.src ? (
            <img
              src={project.preview.src}
              alt=""
              style={{ objectPosition: imgPos }}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span className="ls__mock-code">
              <span className="ls__mock-term-lines">
                <span className="ls__mock-line ls__mock-line--accent" />
                <span className="ls__mock-line ls__mock-line--mid" />
                <span className="ls__mock-line ls__mock-line--short" />
                <span className="ls__mock-line ls__mock-line--accent ls__mock-line--half" />
              </span>
            </span>
          )}
        </span>
      </span>
    </span>
  )
}

function ProjectPanoramaCard({ item, index, isActive, onOpen, onFocus, suppressClickRef }) {
  const { project, href, accent, pill, domain, imgPos, titleLines, blurb, tags = [] } = item
  const className = `ls__pano-card${accent ? ' is-accent' : ''}${isActive ? ' is-active' : ''}`
  const style = { '--enter-i': index }

  const inner = (
    <>
      <span className="ls__pano-left">
        <span className="ls__pano-top">
          <span className="ls__bento-plus" aria-hidden="true">
            <MousePointer2 size={14} strokeWidth={2} />
          </span>
          {pill && <span className="ls__mock-pill">{pill}</span>}
        </span>

        <span className="ls__bento-copy">
          <span className="ls__bento-title">
            {titleLines[0]}
            <br />
            {titleLines[1]}
          </span>
          {blurb && <span className="ls__bento-sub">{blurb}</span>}
        </span>

        {tags.length > 0 && (
          <span className="ls__pano-tags" aria-hidden="true">
            {tags.map((tag) => (
              <span key={tag} className="ls__pano-tag">
                {tag}
              </span>
            ))}
          </span>
        )}
      </span>

      <BentoMediaVisual domain={domain} project={project} imgPos={imgPos} />
    </>
  )

  const handleClick = (e) => {
    if (suppressClickRef.current) {
      e.preventDefault()
      return
    }
    if (!isActive) {
      e.preventDefault()
      onFocus()
      return
    }
    if (project) {
      onOpen(project.id)
    }
  }

  if (href && isActive) {
    return (
      <a
        className={className}
        style={style}
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={handleClick}
      >
        {inner}
      </a>
    )
  }

  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={handleClick}
      aria-haspopup={isActive && project ? 'dialog' : undefined}
      aria-label={isActive ? `${titleLines[0]} ${titleLines[1]}` : `Focus ${titleLines[0]}`}
    >
      {inner}
    </button>
  )
}

function ProjectPanorama({ onOpen }) {
  const items = useMemo(() => {
    const byId = (id, fallbackIdx) =>
      projects.find((p) => p.id === id) ?? projects[fallbackIdx] ?? projects[0]

    const first = byId('dasigconnect', 0)
    const second = byId('peertayo', 1)
    const third = byId('xor', 2)
    const fourth = projects[3]

    const list = [
      {
        key: first.id,
        project: first,
        accent: true,
        pill: 'Capstone \u2022 DOST Region 7',
        domain: 'dasigconnect.com',
        imgPos: 'left top',
        titleLines: [first.title, 'Editorial platform'],
        blurb: 'Capstone multi-HEI editorial pipeline and Meta auto-publishing for DOST Region 7.',
        tags: ['Editorial Pipeline', 'Meta Graph API'],
      },
      {
        key: second.id,
        project: second,
        accent: false,
        pill: 'Web App \u2022 Live',
        domain: 'peertayo-web.onrender.com',
        imgPos: 'top center',
        titleLines: [second.title, 'Peer evaluation'],
        blurb: 'Structured, private teammate assessments for classrooms and project groups.',
        tags: ['Peer Evaluation', 'Render'],
      },
      {
        key: third.id,
        project: third,
        accent: false,
        pill: 'Study App \u2022 Live',
        domain: 'xor-six.vercel.app',
        imgPos: 'left top',
        titleLines: ['XOR Study', 'Flashcards & streaks'],
        blurb: 'Turns lecture PDFs and notes into interactive quizzes with daily streak tracking.',
        tags: ['Smart Import', 'Flashcards'],
      },
    ]

    if (fourth) {
      list.push({
        key: fourth.id,
        project: fourth,
        accent: false,
        pill: fourth.timeframe,
        domain: fourth.links?.live?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') || fourth.id,
        imgPos: 'top center',
        titleLines: [fourth.title, fourth.category],
        blurb: fourth.summary,
        tags: fourth.stack?.slice(0, 2) ?? [],
      })
    } else {
      list.push({
        key: 'github-archive',
        href: 'https://github.com/markstatic12',
        accent: false,
        pill: 'GitHub \u2022 Archive',
        domain: 'github.com/markstatic12',
        titleLines: ['Open-source', '& repositories'],
        blurb: 'Source code, full-stack coursework, and UI experiments on GitHub.',
        tags: ['React', 'Spring Boot', 'UI/UX'],
      })
    }

    return list
  }, [])

  const count = items.length
  const [active, setActive] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [stageW, setStageW] = useState(1200)
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const stageRef = useRef(null)
  const suppressClickRef = useRef(false)
  const suppressTimerRef = useRef(null)
  const dragRef = useRef({
    down: false,
    moved: false,
    captured: false,
    pointerId: null,
    startX: 0,
    rawDelta: 0,
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return undefined

    const measure = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0) {
        setStageW((prev) => (Math.abs(prev - rect.width) < 1 ? prev : rect.width))
      }
    }

    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(
    () => () => {
      if (suppressTimerRef.current) window.clearTimeout(suppressTimerRef.current)
    },
    [],
  )

  const go = (i) => setActive(Math.max(0, Math.min(count - 1, i)))

  const isCompact = stageW < 640
  const cardW = isCompact
    ? Math.round(stageW * 0.86)
    : Math.min(580, Math.max(340, Math.round(stageW * 0.48)))
  const gap = isCompact ? 16 : 24
  const stepDeg = isCompact ? 12 : 16
  const stepRad = (stepDeg * Math.PI) / 180
  const radius = (cardW + gap) / stepRad

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    dragRef.current = {
      down: true,
      moved: false,
      captured: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      rawDelta: 0,
    }
  }

  const onPointerMove = (e) => {
    const d = dragRef.current
    if (!d.down || d.pointerId !== e.pointerId) return
    const dx = e.clientX - d.startX
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true
      setIsDragging(true)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
        d.captured = true
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    if (!d.moved) return

    let delta = -dx / (cardW + gap)
    const target = active + delta
    if (target < 0) {
      delta = -active + (target - 0) * 0.3
    } else if (target > count - 1) {
      delta = count - 1 - active + (target - (count - 1)) * 0.3
    }
    d.rawDelta = delta
    setDragOffset(delta)
  }

  const finishDrag = (e) => {
    const d = dragRef.current
    if (!d.down || d.pointerId !== e.pointerId) return
    if (d.captured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {
        // Ignore if already released
      }
    }
    const wasMoved = d.moved
    const finalDelta = d.rawDelta
    dragRef.current = {
      down: false,
      moved: false,
      captured: false,
      pointerId: null,
      startX: 0,
      rawDelta: 0,
    }
    setIsDragging(false)
    setDragOffset(0)

    if (wasMoved) {
      suppressClickRef.current = true
      if (suppressTimerRef.current) window.clearTimeout(suppressTimerRef.current)
      suppressTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false
      }, 60)

      if (Math.abs(finalDelta) > 0.16) {
        go(active + Math.sign(finalDelta))
      }
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(active + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(active - 1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      go(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      go(count - 1)
    }
  }

  return (
    <div
      className={`ls__pano${isDragging ? ' is-dragging' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      onKeyDown={onKeyDown}
    >
      <div
        ref={stageRef}
        className="ls__pano-mask"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div className="ls__pano-stage">
          {items.map((item, i) => {
            const d = i - (active + dragOffset)
            const clampedD = Math.max(-2.6, Math.min(2.6, d))
            const absD = Math.abs(d)

            let transform
            if (reducedMotion) {
              const tx = clampedD * (cardW + gap)
              transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`
            } else {
              const angle = clampedD * stepRad
              const tx = radius * Math.sin(angle)
              const tz = radius * (1 - Math.cos(angle))
              const rotY = -clampedD * stepDeg
              transform = `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg)`
            }

            const opacity = absD > 2.2 ? 0 : Math.max(0.28, 1 - absD * 0.28)
            const zIndex = 10 - Math.round(absD * 2)
            const isActive = i === active

            return (
              <div
                key={item.key}
                className="ls__pano-slide"
                style={{
                  width: `${cardW}px`,
                  transform,
                  opacity,
                  zIndex,
                  pointerEvents: absD > 2.2 ? 'none' : undefined,
                }}
                data-active={isActive || undefined}
              >
                <ProjectPanoramaCard
                  item={item}
                  index={i}
                  isActive={isActive}
                  onOpen={onOpen}
                  onFocus={() => go(i)}
                  suppressClickRef={suppressClickRef}
                />
              </div>
            )
          })}
        </div>
      </div>

      <div className="ls__pano-controls">
        <button
          type="button"
          className="ls__pano-arrow"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          aria-label="Previous project"
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </button>

        <div className="ls__pano-pips">
          {items.map((item, i) => (
            <button
              key={item.key}
              type="button"
              className="ls__pano-pip"
              aria-label={`Show ${item.titleLines[0]}`}
              aria-current={i === active || undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>

        <span className="ls__pano-counter" aria-hidden="true">
          {`${String(active + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`}
        </span>

        <button
          type="button"
          className="ls__pano-arrow"
          onClick={() => go(active + 1)}
          disabled={active === count - 1}
          aria-label="Next project"
        >
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>

      <p className="ls__sr" aria-live="polite">
        {`Project ${active + 1} of ${count}: ${items[active].titleLines[0]}`}
      </p>
    </div>
  )
}

function CertificateCard({ cert, index }) {
  const body = (
    <>
      <span className="ls__thumb ls__thumb--cert">
        <img src={cert.image} alt="" loading="lazy" decoding="async" />
        {cert.placeholder && <span className="ls__tag">Placeholder</span>}
      </span>
      <span className="ls__card-body">
        <span className="ls__card-title">{cert.title}</span>
        <span className="ls__card-sub">
          {cert.issuer}, {cert.year}
        </span>
        {cert.link && (
          <span className="ls__card-foot">
            View credential
            <span className="ls__card-go" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </span>
        )}
      </span>
    </>
  )
  return cert.link ? (
    <a className="ls__card" style={{ '--k': index }} href={cert.link} target="_blank" rel="noreferrer">
      {body}
    </a>
  ) : (
    <div className="ls__card ls__card--static" style={{ '--k': index }}>
      {body}
    </div>
  )
}

export default function LaptopSite({ startAt = 'top', onExitTop, onExitBottom }) {
  const rootRef = useRef(null)
  const spotRef = useRef(null)
  const scrollRef = useRef(null)
  const certsRef = useRef(null)
  const experienceRef = useRef(null)
  const [certsVisible, setCertsVisible] = useState(false)
  const [openId, setOpenId] = useState(null)
  const open = projects.find((p) => p.id === openId)

  useEffect(() => {
    const root = scrollRef.current
    const target = certsRef.current
    if (!root || !target) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) {
          setCertsVisible(true)
        } else if (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom) {
          setCertsVisible(false)
        }
      },
      {
        root,
        threshold: 0.18,
        rootMargin: '0px 0px -6% 0px',
      },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = startAt === 'end' ? el.scrollHeight : 0
    el.focus({ preventScroll: true })
  }, [startAt])

  // A soft light follows the pointer across the dot grid (fine pointers only).
  useEffect(() => {
    const root = rootRef.current
    const spot = spotRef.current
    if (!root || !spot) return undefined
    const fine = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!fine.matches) return undefined
    let raf = 0
    let x = 0
    let y = 0
    const paint = () => {
      raf = 0
      spot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      spot.style.opacity = '1'
    }
    const onMove = (e) => {
      const r = root.getBoundingClientRect()
      x = e.clientX - r.left
      y = e.clientY - r.top
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const onLeave = () => {
      spot.style.opacity = '0'
    }
    root.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Nav requests from outside (rail, hash, room buttons) arrive as focusedId.
  useEffect(() => {
    const take = () => {
      const { focusedId } = journeyStore.getState()
      const el = scrollRef.current
      if (!focusedId || !el) return
      const top = focusedId === 'experience' ? (experienceRef.current?.offsetTop ?? 0) - 24 : 0
      el.scrollTo({ top, behavior: 'smooth' })
      journeyStore.setState({ focusedId: null, mode: 'overview' })
    }
    take()
    const unsubscribe = journeyStore.subscribe(take)
    const unregister = journeyStore._registerProjectScroller((i) => {
      if (projects[i]) setOpenId(projects[i].id)
    })
    return () => {
      unsubscribe()
      unregister()
    }
  }, [])

  // Section index for the rail and the store.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return undefined
    let raf = 0
    const sync = () => {
      raf = 0
      const line = el.scrollTop + el.clientHeight * 0.5
      const inExperience = experienceRef.current && line >= experienceRef.current.offsetTop
      journeyStore.setState({
        activeIndex: inExperience ? EXPERIENCE_INDEX : PROJECTS_INDEX,
        selectedId: inExperience ? 'experience' : 'projects',
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync)
    }
    sync()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Leaving the laptop: keep scrolling past either end. The edge has to be
  // reached first and held briefly, so a fling that lands on it does not exit.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return undefined
    const openedAt = performance.now()
    let edge = 'top'
    let since = openedAt
    let touchY = null
    const measure = () => {
      const atTop = el.scrollTop <= 1
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
      const next = atTop ? 'top' : atBottom ? 'bottom' : null
      if (next !== edge) {
        edge = next
        since = performance.now()
      }
    }
    const tryLeave = (dir) => {
      measure()
      const now = performance.now()
      if (now - openedAt < OPEN_GUARD_MS) return
      if (!edge || now - since < EDGE_HOLD_MS) return
      if (dir < 0 && edge === 'top') onExitTop?.()
      if (dir > 0 && edge === 'bottom') onExitBottom?.()
    }
    const inDialog = (e) => e.target instanceof Element && e.target.closest('dialog')
    const onWheel = (e) => {
      if (!inDialog(e) && Math.abs(e.deltaY) > 4) tryLeave(Math.sign(e.deltaY))
    }
    const onTouchStart = (e) => {
      touchY = inDialog(e) ? null : (e.touches[0]?.clientY ?? null)
    }
    const onTouchMove = (e) => {
      if (touchY == null) return
      const dy = touchY - (e.touches[0]?.clientY ?? touchY)
      if (Math.abs(dy) > 48) {
        tryLeave(Math.sign(dy))
        touchY = null
      }
    }
    el.addEventListener('scroll', measure, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: true })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      el.removeEventListener('scroll', measure)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
    }
  }, [onExitTop, onExitBottom])

  return (
    <div ref={rootRef} className={`ls ${startAt === 'end' ? 'ls--enter-end' : 'ls--enter'}`}>
      <div className="ls__bg" aria-hidden="true">
        <div className="ls__dots" />
        <div ref={spotRef} className="ls__spot" />
      </div>

      <div ref={scrollRef} className="ls__scroll" tabIndex={-1}>
        <nav className="ls__top" aria-label="Inside the laptop">
          <button type="button" className="ls__ghost" onClick={onExitTop}>
            <CornerUpLeft size={16} aria-hidden="true" />
            <span className="ls__ghost-label">Back to the room</span>
          </button>
          <button type="button" className="ls__contact" onClick={onExitBottom}>
            <span className="ls__contact-label">Continue to contact</span>
            <span className="ls__contact-short">Contact</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </nav>

        <div className="ls__projects-field">
          <div className="ls__projects-threads" aria-hidden="true">
            <WebThreads
              colors={['#5ca800', '#c8ff00', '#ecff9e']}
              coreColor="#FFFFFF"
              threadCount={6}
              spread={0.18}
              lightMode={false}
              speed={0.2}
              frequency={5}
              taper={1}
              position={0.5}
              pinch={0.5}
              nodes={1}
              angle={0}
              glow={0.02}
              falloff={0.6}
              thickness={1.1}
              brightness={0.6}
              opacity={1}
              depth={0}
              pulses={0}
              mirror
              shimmer={false}
              fade={0}
              grain={0.05}
              intro
              introDelay={0.12}
              mouseInteraction
              mouseStrength={0.5}
              pulseOnClick
              paused={false}
            />
          </div>

          <header className="ls__hero">
            <div className="ls__hero-text">
              <div className="section-heading-row">
                <span className="section-heading-num" aria-hidden="true">
                  04
                </span>
                <HighlighterLabel>Projects</HighlighterLabel>
              </div>
              <h2 className="ls__display">
                Selected <em>work</em>
              </h2>
              <p className="ls__lede">
                Things I designed, built and shipped. Open a project for its video pitch, the
                decisions behind it, and the links.
              </p>
            </div>
          </header>

          <div className="ls__page ls__page--projects">
            <section className="ls__section" id="laptop-projects" aria-labelledby="ls-projects">
              <SectionHead id="ls-projects" title="Featured" accent="projects" count={projects.length} />
              <ProjectPanorama onOpen={setOpenId} />
            </section>
          </div>
        </div>

        <Ribbon />

        <div className="ls__page">
          <section
            ref={certsRef}
            className={`ls__section ls__section--certs${certsVisible ? ' is-visible' : ''}`}
            aria-labelledby="ls-certificates"
          >
            <SectionHead id="ls-certificates" title="Earned" accent="certificates" count={certificates.length} />
            <ul className="ls__grid">
              {certificates.map((c, i) => (
                <li key={c.id} className="ls__cert-item" style={{ '--k': i }}>
                  <CertificateCard cert={c} index={i} />
                </li>
              ))}
            </ul>
          </section>

          <section ref={experienceRef} className="ls__section" id="laptop-experience" aria-labelledby="ls-experience">
            <SectionHead id="ls-experience" title="Experience" accent="so far" count={experience.length} />
            <ol className="ls__jobs">
              {experience.map((item) => (
                <li key={item.id} className={`ls__job${item.placeholder ? ' ls__job--placeholder' : ''}`}>
                  <span className="ls__job-period">{item.period}</span>
                  <span className="ls__job-main">
                    <span className="ls__job-title">{item.title}</span>
                    <span className="ls__card-sub">{item.org}</span>
                  </span>
                  {item.placeholder ? (
                    <span className="ls__tag ls__tag--inline">Placeholder</span>
                  ) : (
                    <span className="ls__job-tags">{item.tags.slice(0, 2).join(', ')}</span>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <button type="button" className="ls__next" onClick={onExitBottom}>
            <span>
              <span className="ls__next-label">Next</span>
              <span className="ls__next-title">
                Let&apos;s talk, back in <em>the room.</em>
              </span>
            </span>
            <span className="ls__card-go ls__card-go--big" aria-hidden="true">
              <ArrowRight size={20} />
            </span>
          </button>
        </div>
      </div>

      {open && <ProjectDialog project={open} media={projectMedia[open.id]} onClose={() => setOpenId(null)} />}
    </div>
  )
}
