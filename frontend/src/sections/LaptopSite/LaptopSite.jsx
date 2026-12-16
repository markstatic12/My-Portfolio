import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, CornerUpLeft, Globe, Layers } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { certificates } from '../../data/certificatesContent'
import { experience } from '../../data/experienceContent'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { projectMedia } from '../../data/projectMedia'
import { projects } from '../../data/projectsContent'
import { journeyStore } from '../../scene3d/journeyStore'
import ProjectDialog from './ProjectDialog'
import './LaptopSite.css'

// What is on the laptop screen once the camera is inside: a lime hero with
// the boy, then a rounded dark sheet holding the projects slideshow (the
// front card opens the project's details and video pitch), a ribbon of the
// tools behind them, Certificates, Experience, and the way on to Contact.
// It is its own scroll container; scrolling on past its top returns to the
// room's Skills beat, past its bottom to Contact. The 3D laptop screen in
// the room draws the top of this page (scene3d/roomSkills3D.js): keep the
// two in step.
const PROJECTS_INDEX = 3
const EXPERIENCE_INDEX = 4
const SWIPE_PX = 40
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

function ProjectCard({ project, front, onOpen, onSelect }) {
  const second = project.links.live
    ? { Icon: Globe, label: 'Live site' }
    : { Icon: Calendar, label: project.timeframe }
  const feats = [{ Icon: Layers, label: project.stack[0] }, second]
  return (
    <button
      type="button"
      className="ls__card ls__card--project"
      onClick={front ? onOpen : onSelect}
      aria-haspopup={front ? 'dialog' : undefined}
      aria-hidden={front ? undefined : true}
      tabIndex={front ? undefined : -1}
    >
      <span className="ls__thumb">
        <img src={project.preview.src} alt="" loading="lazy" decoding="async" />
        <span className="ls__tag">{project.category}</span>
      </span>
      <span className="ls__card-body">
        <span className="ls__card-title">{project.title}</span>
        <span className="ls__card-sub">{project.role}</span>
        <span className="ls__feats">
          {feats.map(({ Icon, label }) => (
            <span key={label} className="ls__feat">
              <span className="ls__feat-icon" aria-hidden="true">
                <Icon size={14} />
              </span>
              {label}
            </span>
          ))}
        </span>
        <span className="ls__card-text">{project.summary}</span>
        <span className="ls__card-foot">
          View project
          <span className="ls__card-go" aria-hidden="true">
            <ArrowUpRight size={16} />
          </span>
        </span>
      </span>
    </button>
  )
}

// Projects as a slideshow: one card in front, its neighbours behind on
// either side. Arrows, dots, a swipe, the arrow keys, or a click on a card
// behind brings it forward; the front card opens the project's details.
function ProjectDeck({ onOpen }) {
  const [active, setActive] = useState(0)
  const n = projects.length
  const touchX = useRef(null)
  const go = (i) => setActive(((i % n) + n) % n)
  const rel = (i) => {
    let d = i - active
    if (d > n / 2) d -= n
    if (d < -n / 2) d += n
    return d
  }
  const current = projects[active]
  return (
    <div
      className="ls__deck"
      role="group"
      aria-roledescription="carousel"
      aria-label="Projects"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(active + 1)
        if (e.key === 'ArrowLeft') go(active - 1)
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return
        const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current
        if (Math.abs(dx) > SWIPE_PX) go(active + (dx < 0 ? 1 : -1))
        touchX.current = null
      }}
    >
      <div className="ls__deck-stage">
        {projects.map((p, i) => {
          const d = rel(i)
          return (
            <div
              key={p.id}
              className="ls__deck-slide"
              style={{ '--d': d, '--ad': Math.abs(d) }}
              data-front={d === 0 || undefined}
              data-far={Math.abs(d) > 1 || undefined}
            >
              <ProjectCard project={p} front={d === 0} onOpen={() => onOpen(p.id)} onSelect={() => go(i)} />
            </div>
          )
        })}
      </div>
      <div className="ls__deck-controls">
        <button type="button" className="ls__arrow" onClick={() => go(active - 1)} aria-label="Previous project">
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div className="ls__pips">
          {projects.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="ls__pip"
              aria-label={`Show ${p.title}`}
              aria-current={i === active || undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button type="button" className="ls__arrow" onClick={() => go(active + 1)} aria-label="Next project">
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="ls__sr" aria-live="polite">
        {`Project ${active + 1} of ${n}: ${current.title}`}
      </p>
    </div>
  )
}

function CertificateCard({ cert, index }) {
  const body = (
    <>
      <span className="ls__thumb">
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
  const experienceRef = useRef(null)
  const [openId, setOpenId] = useState(null)
  const open = projects.find((p) => p.id === openId)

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
    <div ref={rootRef} className="ls">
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

        <div className="ls__lime">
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
          <img className="ls__boy" src="/images/hero-boy.webp" alt="" width="1000" height="1200" decoding="async" />
        </header>

        <section className="ls__sheet" id="laptop-projects" aria-labelledby="ls-projects">
          <SectionHead id="ls-projects" title="Featured" accent="projects" count={projects.length} />
          <ProjectDeck onOpen={setOpenId} />
        </section>
        </div>

        <Ribbon />

        <div className="ls__page">
          <section className="ls__section" aria-labelledby="ls-certificates">
            <SectionHead id="ls-certificates" title="Earned" accent="certificates" count={certificates.length} />
            <ul className="ls__grid">
              {certificates.map((c, i) => (
                <li key={c.id}>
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
