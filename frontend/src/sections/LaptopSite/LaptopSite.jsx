import { ArrowLeft, ArrowRight, ArrowUpRight, CornerUpLeft } from 'lucide-react'
import { AnimatePresence, motion, usePresenceData, useReducedMotion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { certificates } from '../../data/certificatesContent'
import { experience } from '../../data/experienceContent'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { projectMedia } from '../../data/projectMedia'
import { allWork, featuredProjects, moreWorkLink, projects } from '../../data/projectsContent'
import { journeyStore } from '../../scene3d/journeyStore'
import ProjectDialog from './ProjectDialog'
import './LaptopSite.css'

// What is on the laptop screen once the camera is inside: a clean dark
// header, the featured projects slideshow (the front card opens its case)
// with an All work list behind a toggle, a ribbon of the tools behind them,
// Certificates, Experience, and the way on to Contact.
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

const HANDLES = ['tl', 'tr', 'bl', 'br']
const FRAME_HANDLES = ['tl', 'tm', 'tr', 'mr', 'br', 'bm', 'bl', 'ml']
const pad2 = (n) => String(n).padStart(2, '0')
const EASE = [0.2, 0.8, 0.2, 1]
// Featured card and All work panel are one shape that morphs between the two.
const SHELL_ID = 'ls-work-shell'

// Corner handles shown on an All work row when it is hovered or focused.
function Handles() {
  return (
    <span className="ls__sel" aria-hidden="true">
      {HANDLES.map((pos) => (
        <span key={pos} className={`ls__sel-h ls__sel-h--${pos}`} />
      ))}
    </span>
  )
}

// A masked line: its content rolls up into view and rolls on up out of it.
const lineVariants = {
  enter: { y: '108%' },
  center: { y: '0%', transition: { duration: 0.42, ease: EASE } },
  exit: { y: '-108%', transition: { duration: 0.24, ease: EASE } },
}

function Line({ className = '', children }) {
  return (
    <span className={`ls__line ${className}`}>
      <motion.span className="ls__line-in" variants={lineVariants}>
        {children}
      </motion.span>
    </span>
  )
}

// The preview wipes in from the side you are travelling toward and out the
// other way, while the screenshot settles from a slight zoom.
const previewVariants = {
  enter: (dir) => ({ clipPath: dir < 0 ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)' }),
  center: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.5, ease: EASE } },
  exit: (dir) => ({
    clipPath: dir < 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
    transition: { duration: 0.32, ease: EASE },
  }),
}

const shotVariants = {
  enter: { scale: 1.12 },
  center: { scale: 1, transition: { duration: 0.55, ease: EASE } },
  exit: { scale: 1.04, transition: { duration: 0.32, ease: EASE } },
}

// One project's words, straight on the canvas. Several can be on screen for
// a moment while one leaves and the next arrives, stacked in one grid cell.
function StageText({ project, index, delay, onOpen }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="ls__stage-words"
      initial="enter"
      animate="center"
      exit="exit"
      variants={{
        enter: {},
        center: { transition: { delayChildren: delay, staggerChildren: 0.055 } },
        exit: { transition: { staggerChildren: 0.025 } },
      }}
    >
      <Line className="ls__stage-num">{pad2(index + 1)}</Line>
      <Line className="ls__stage-meta">
        {project.kind} <span aria-hidden="true">{'\u00b7'}</span> {project.timeframe}
        {project.status && (
          <span className={`ls__stage-status${project.status === 'Live' ? ' is-live' : ''}`}>
            {project.status}
          </span>
        )}
      </Line>
      <h3 className="ls__stage-title">
        <Line>{project.title}</Line>
      </h3>
      <Line className="ls__stage-sub">{project.line}</Line>
      <Line className="ls__stage-proof">{[project.role, ...(project.tools ?? [])].join(' \u00b7 ')}</Line>

      {/* Buttons fade up rather than roll through a mask, so their focus
          ring is never clipped. */}
      <motion.div
        className="ls__stage-actions"
        variants={{
          enter: reduce ? {} : { opacity: 0, y: 12 },
          center: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
          exit: reduce ? {} : { opacity: 0, y: -8, transition: { duration: 0.2, ease: EASE } },
        }}
      >
        <button type="button" className="ls__btn ls__btn--solid" onClick={() => onOpen(project.id)} aria-haspopup="dialog">
          Open case
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        {project.links?.live && (
          <a className="ls__btn ls__btn--ghost" href={project.links.live} target="_blank" rel="noreferrer">
            Visit site
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </motion.div>
    </motion.div>
  )
}

// The screenshot, as a bare browser window. It wipes in from the side you
// are travelling toward and out the other way, settling from a slight zoom.
function StageShot({ project, delay, dir }) {
  const travel = usePresenceData() ?? dir
  return (
    <motion.span
      className="ls__stage-shot"
      custom={travel}
      initial="enter"
      animate="center"
      exit="exit"
      variants={{
        enter: previewVariants.enter,
        center: { ...previewVariants.center, transition: { ...previewVariants.center.transition, delay } },
        exit: previewVariants.exit,
      }}
    >
      {project.preview?.src && (
        <motion.img
          variants={{
            enter: shotVariants.enter,
            center: { ...shotVariants.center, transition: { ...shotVariants.center.transition, delay } },
            exit: shotVariants.exit,
          }}
          src={project.preview.src}
          alt=""
          style={{ objectPosition: project.imgPos ?? 'top center' }}
          decoding="async"
        />
      )}
    </motion.span>
  )
}

// A number that rolls to its next value in the direction of travel.
function Roll({ value, dir }) {
  return (
    <span className="ls__roll">
      <AnimatePresence initial={false} custom={dir}>
        <motion.span
          key={value}
          className="ls__roll-in"
          custom={dir}
          variants={{
            enter: (d) => ({ y: d < 0 ? '-100%' : '100%' }),
            center: { y: '0%' },
            exit: (d) => ({ y: d < 0 ? '100%' : '-100%' }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.32, ease: EASE }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

// Featured projects, with no card around them: the words sit on the canvas
// on the left, the screenshot on the right inside a lime selection frame.
// On first load the screenshot window opens out of its middle like a frame
// being drawn and the words roll up. Next and back roll the words out and
// in, wipe the screenshot across, and roll the counter. The screenshot
// window and the All work panel are one shape that morphs between the two.
function ProjectStage({ position, onMove, onOpen, onSeeAll, totalCount, firstLoad }) {
  const reduce = useReducedMotion()
  const items = featuredProjects
  const count = items.length
  const [active, dir] = position
  // A swipe ends with a pointer-up on the screenshot; that must not open it.
  const pannedRef = useRef(false)
  const project = items[active]
  const nextProject = items[(active + 1) % count]
  const isLast = active === count - 1
  const hasMore = totalCount > count

  const go = (i) => {
    const next = Math.max(0, Math.min(count - 1, i))
    if (next !== active) onMove([next, next > active ? 1 : -1])
  }

  const goNext = () => (isLast ? onMove([0, 1]) : go(active + 1))

  const onKeyDown = (e) => {
    if (e.target instanceof Element && e.target.closest('a')) return
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      goNext()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(active - 1)
    }
  }

  const onPanEnd = (_, info) => {
    pannedRef.current = true
    window.setTimeout(() => {
      pannedRef.current = false
    }, 60)
    if (Math.abs(info.offset.x) > 60 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) {
      go(active - Math.sign(info.offset.x))
    }
  }

  const opening = firstLoad && !reduce
  // First words wait for the window to open; coming back from All work the
  // screenshot waits for the morph to land.
  const wordsDelay = reduce ? 0 : opening ? 0.5 : 0.06
  const shotDelay = reduce ? 0 : opening ? 0.55 : firstLoad ? 0 : 0.3
  const layout = { duration: 0.5, ease: EASE }

  return (
    <div
      className="ls__stage"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      onKeyDown={onKeyDown}
    >
      <div className="ls__stage-grid">
        <div className="ls__stage-text">
          <AnimatePresence initial={!reduce}>
            <StageText key={project.id} project={project} index={active} delay={wordsDelay} onOpen={onOpen} />
          </AnimatePresence>
        </div>

        <div className="ls__stage-media">
          <motion.div
            className="ls__stage-shell"
            layoutId={reduce ? undefined : SHELL_ID}
            transition={opening ? { duration: 0.55, ease: EASE, delay: 0.15, layout } : { layout }}
            initial={opening ? { clipPath: 'inset(44% 38% 44% 38% round 20px)' } : false}
            animate={
              opening ? { clipPath: 'inset(0% 0% 0% 0% round 20px)', transitionEnd: { clipPath: 'none' } } : undefined
            }
            onPanEnd={onPanEnd}
            onClick={() => {
              if (!pannedRef.current) onOpen(project.id)
            }}
            aria-hidden="true"
          >
            <span className="ls__mock-term-bar">
              <span className="ls__mock-dot" />
              <span className="ls__mock-dot" />
              <span className="ls__mock-dot" />
              <span className="ls__mock-term-url">{project.domain}</span>
            </span>
            <span className="ls__stage-shots">
              <AnimatePresence initial={!reduce} custom={dir}>
                <StageShot key={project.id} project={project} delay={shotDelay} dir={dir} />
              </AnimatePresence>
            </span>
          </motion.div>

          <motion.span
            className="ls__frame"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: opening ? 0.5 : 0.3 }}
          >
            {FRAME_HANDLES.map((pos, i) => (
              <motion.span
                key={pos}
                className={`ls__frame-h ls__frame-h--${pos}`}
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16, ease: EASE, delay: (opening ? 0.58 : 0.32) + i * 0.035 }}
              />
            ))}
            <span className="ls__frame-label">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={project.id}
                  className="ls__frame-label-in"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.26, ease: EASE }}
                >
                  {project.domain}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.span>
        </div>
      </div>

      <motion.div
        className="ls__stage-controls"
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE, delay: opening ? 0.75 : 0.3 }}
      >
        <div className="ls__stage-progress" aria-hidden="true">
          <span className="ls__stage-count">
            <Roll value={pad2(active + 1)} dir={dir} />
          </span>
          <span className="ls__stage-track">
            {items.map((p, i) => (
              <span key={p.id} className={`ls__stage-seg${i <= active ? ' is-on' : ''}`} />
            ))}
          </span>
          <span className="ls__stage-count ls__stage-count--total">{pad2(count)}</span>
        </div>

        <div className="ls__stage-nav">
          <button
            type="button"
            className="ls__round"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label="Previous project"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>

          {isLast && hasMore ? (
            <button type="button" className="ls__next-btn" onClick={onSeeAll}>
              <span className="ls__next-btn-text">
                <span className="ls__next-btn-label">Next</span>
                <span className="ls__next-btn-name">All work ({totalCount})</span>
              </span>
              <span className="ls__next-btn-icon" aria-hidden="true">
                <ArrowRight size={18} />
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="ls__next-btn"
              onClick={goNext}
              aria-label={`Next project: ${nextProject.title}`}
            >
              <span className="ls__next-btn-text" aria-hidden="true">
                <span className="ls__next-btn-label">Next</span>
                <span className="ls__next-btn-name">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={nextProject.id}
                      className="ls__next-btn-name-in"
                      initial={{ y: '100%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      exit={{ y: '-100%', opacity: 0 }}
                      transition={{ duration: 0.28, ease: EASE }}
                    >
                      {nextProject.title}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
              <span className="ls__next-btn-icon" aria-hidden="true">
                <ArrowRight size={18} />
              </span>
            </button>
          )}
        </div>
      </motion.div>

      <p className="ls__sr" aria-live="polite">
        {`Project ${active + 1} of ${count}: ${project.title}`}
      </p>
    </div>
  )
}

// Every project as one dense row on a solid panel: year, name, role, kind,
// status. The featured card morphs into this panel, then the rows rise in
// one after another. It fills the same box as the stage and scrolls inside
// it, so any number of projects never moves the sections below.
function WorkIndex({ onOpen }) {
  const reduce = useReducedMotion()
  const listed = allWork.filter((p) => p.tier !== 'archive')
  const archived = allWork.filter((p) => p.tier === 'archive')
  const rowVariants = {
    hidden: { opacity: 0, y: 14, clipPath: 'inset(0% 0% 100% 0%)' },
    shown: { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.38, ease: EASE } },
  }

  return (
    <motion.div
      className="ls__index"
      layoutId={reduce ? undefined : SHELL_ID}
      transition={{ layout: { duration: 0.5, ease: EASE } }}
    >
      <motion.div
        className="ls__index-head"
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <span>Year</span>
        <span>Project</span>
        <span>Role</span>
        <span>Kind</span>
        <span>Status</span>
      </motion.div>

      <div className="ls__index-scroll">
        <motion.ul
          className="ls__index-list"
          initial={reduce ? false : 'hidden'}
          animate="shown"
          variants={{ shown: { transition: { delayChildren: 0.34, staggerChildren: 0.06 } } }}
        >
          {listed.map((p) => (
            <motion.li key={p.id} variants={rowVariants}>
              <IndexRow project={p} onOpen={onOpen} />
            </motion.li>
          ))}
        </motion.ul>

        {archived.length > 0 && (
          <details className="ls__archive">
            <summary>Archive ({archived.length})</summary>
            <ul className="ls__index-list">
              {archived.map((p) => (
                <li key={p.id}>
                  <IndexRow project={p} onOpen={onOpen} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <motion.a
        className="ls__index-more"
        href={moreWorkLink.href}
        target="_blank"
        rel="noreferrer"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      >
        {moreWorkLink.label}
        <ArrowUpRight size={14} aria-hidden="true" />
      </motion.a>
    </motion.div>
  )
}

function IndexRow({ project, onOpen }) {
  return (
    <button
      type="button"
      className="ls__index-row"
      onClick={() => onOpen(project.id)}
      aria-haspopup="dialog"
    >
      <Handles />
      <span className="ls__index-year">{project.timeframe}</span>
      <span className="ls__index-name">
        {project.title}
        <span className="ls__index-line">{project.line}</span>
      </span>
      <span className="ls__index-role">{project.role}</span>
      <span className="ls__index-kind">{project.kind}</span>
      <span className={`ls__card-status${project.status === 'Live' ? ' is-live' : ''}`}>
        {project.status}
      </span>
    </button>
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
        {cert.link ? (
          <span className="ls__card-foot">
            View credential
            <span className="ls__card-go" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </span>
        ) : cert.placeholder ? (
          <span className="ls__card-foot ls__card-foot--muted">Coming soon</span>
        ) : null}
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
  const [view, setView] = useState('featured')
  // After the first switch the stage stops playing its opening and morphs
  // back from the All work panel instead.
  const [viewSwapped, setViewSwapped] = useState(false)
  // Which featured project is on the stage, and the way the last move went.
  // Kept here so it survives a trip to All work and back.
  const [stagePos, setStagePos] = useState([0, 0])
  const allWorkButtonRef = useRef(null)
  const showView = (next) => {
    if (next === view) return
    setViewSwapped(true)
    setView(next)
  }
  const openIndex = allWork.findIndex((p) => p.id === openId)
  const open = allWork[openIndex]
  const nextProject = open ? allWork[(openIndex + 1) % allWork.length] : null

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
    // Scrolling inside the case dialog or the All work panel stays there.
    const inDialog = (e) =>
      e.target instanceof Element && Boolean(e.target.closest('dialog, .ls__index-scroll'))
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
          <header className="ls__hero">
            <div className="ls__hero-text">
              <div className="section-heading-row">
                <span className="section-heading-num" aria-hidden="true">
                  04
                </span>
                <HighlighterLabel>Projects</HighlighterLabel>
              </div>
              <h2 id="ls-projects" className="ls__display">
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
              <div className="ls__views" role="group" aria-label="Projects view">
                <button
                  type="button"
                  className="ls__view"
                  aria-pressed={view === 'featured'}
                  onClick={() => showView('featured')}
                >
                  Featured ({featuredProjects.length})
                </button>
                <button
                  ref={allWorkButtonRef}
                  type="button"
                  className="ls__view"
                  aria-pressed={view === 'all'}
                  onClick={() => showView('all')}
                >
                  All work ({allWork.length})
                </button>
              </div>
              {/* One fixed-size box for both views, so switching never moves
                  anything below. The featured card and the All work panel
                  share a layoutId: leaving one, the shape morphs into the
                  other. */}
              <div className="ls__panes">
                {view === 'featured' ? (
                  <ProjectStage
                    position={stagePos}
                    onMove={setStagePos}
                    firstLoad={!viewSwapped}
                    onOpen={setOpenId}
                    onSeeAll={() => {
                      showView('all')
                      // The button that was pressed is gone now; keep focus nearby.
                      allWorkButtonRef.current?.focus({ preventScroll: true })
                    }}
                    totalCount={allWork.length}
                  />
                ) : (
                  <WorkIndex onOpen={setOpenId} />
                )}
              </div>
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
            <header className="ls__section-head">
              <div className="section-heading-row">
                <span className="section-heading-num" aria-hidden="true">
                  05
                </span>
                <HighlighterLabel>Certificates</HighlighterLabel>
              </div>
              <h2 id="ls-certificates" className="ls__display">
                Earned <em>certificates</em>
              </h2>
              <p className="ls__lede">
                Verified cloud foundations and technical credentials earned through AWS Academy and ongoing
                coursework.
              </p>
            </header>
            <ul className="ls__grid">
              {certificates.map((c, i) => (
                <li key={c.id} className="ls__cert-item" style={{ '--k': i }}>
                  <CertificateCard cert={c} index={i} />
                </li>
              ))}
            </ul>
          </section>

          <section ref={experienceRef} className="ls__section" id="laptop-experience" aria-labelledby="ls-experience">
            <header className="ls__section-head">
              <div className="section-heading-row">
                <span className="section-heading-num" aria-hidden="true">
                  06
                </span>
                <HighlighterLabel>Experience</HighlighterLabel>
              </div>
              <h2 id="ls-experience" className="ls__display">
                Experience <em>so far</em>
              </h2>
              <p className="ls__lede">
                Academic track, capstone engineering, and hands-on product work built from wireframe to API.
              </p>
            </header>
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

      {open && (
        <ProjectDialog
          project={open}
          media={projectMedia[open.id]}
          position={openIndex + 1}
          total={allWork.length}
          next={nextProject && nextProject.id !== open.id ? nextProject : null}
          onNext={() => setOpenId(nextProject.id)}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  )
}
