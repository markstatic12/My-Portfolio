import { useEffect, useRef, useState } from 'react'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame'
import { profile } from '../../data/profile'
import { journeyStore, useJourney } from '../../scene3d/journeyStore'
import './About.css'

export default function About() {
  const { workflowFocus } = useJourney()
  const sectionRef = useRef(null)
  const [revealState, setRevealState] = useState('wire') // 'wire' | 'revealing' | 'revealed'

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setRevealState('revealed')
      return undefined
    }
    let timers = []
    const trigger = () => {
      setRevealState('revealing')
      // Timed to complete while the traveling frame is still sitting on the
      // portrait (~1500ms), before the user usually scrolls far enough to move
      // the frame to the headline highlight box.
      timers.push(window.setTimeout(() => setRevealState('revealed'), 1800))
    }
    // The DesignCanvas owns the scroll container, so use an intersection
    // observer against that root; fall back to the viewport if it's absent.
    const root = document.querySelector('.dc__scroll') ?? null
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            trigger()
            io.disconnect()
            return
          }
        }
      },
      { root, threshold: 0.2 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      timers.forEach((t) => window.clearTimeout(t))
      timers = []
    }
  }, [])

  // Measure real spacing between the headline/portrait/copy once the layout
  // has settled so the guide chips show live px values rather than hardcoded
  // numbers.
  useEffect(() => {
    if (revealState !== 'revealed') return undefined
    const el = sectionRef.current
    if (!el) return undefined
    const update = () => {
      const phrase = el.querySelector('.about__phrase')
      const portrait = el.querySelector('.about__portrait-frame')
      const copy = el.querySelector('.about__copy')
      if (!phrase || !portrait || !copy) return
      const pr = phrase.getBoundingClientRect()
      const po = portrait.getBoundingClientRect()
      const cp = copy.getBoundingClientRect()
      const gapX = Math.max(0, Math.round(po.left - pr.right))
      const gapY = Math.max(0, Math.round(cp.top - pr.bottom))
      el.style.setProperty('--about-gap-x', `${gapX}px`)
      el.style.setProperty('--about-gap-y', `${gapY}px`)
      const gx = el.querySelector('.about__guide-value--x')
      const gy = el.querySelector('.about__guide-value--y')
      if (gx) gx.textContent = `${gapX}`
      if (gy) gy.textContent = `${gapY}`
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [revealState])

  return (
    <section
      ref={sectionRef}
      className={`section-view about is-${revealState}`}
      id="about"
      aria-labelledby="about-heading"
    >
      <div className="section-view__inner about__grid">
        <div className="about__guides" aria-hidden="true">
          <span className="about__guide about__guide--x">
            <span className="about__guide-value about__guide-value--x">0</span>
            <span className="about__guide-unit">px</span>
          </span>
          <span className="about__guide about__guide--y">
            <span className="about__guide-value about__guide-value--y">0</span>
            <span className="about__guide-unit">px</span>
          </span>
        </div>
        <div className="about__left">
          <div className="section-heading-row">
            <span className="section-heading-num" aria-hidden="true">
              02
            </span>
            <HighlighterLabel>About</HighlighterLabel>
          </div>

          <div className="about__body">
            <div className="about__wire about__wire--text" aria-hidden="true">
              <span className="about__wire-block about__wire-block--h1" />
              <span className="about__wire-block about__wire-block--h2" />
              <span className="about__wire-block about__wire-block--p1" />
              <span className="about__wire-block about__wire-block--p2" />
              <span className="about__wire-block about__wire-block--p3" />
              <span className="about__wire-block about__wire-block--school" />
            </div>

            <h2 id="about-heading" className="about__headline" tabIndex={-1}>
              <span className="about__headline-line about__headline-line--1">
                I design and build interfaces where
              </span>{' '}
              <span className="about__headline-line about__headline-line--2">
                every element has{' '}
                <span
                  className={`about__phrase${workflowFocus === 'figma' ? ' is-highlighted' : ''}`}
                  tabIndex={0}
                  onMouseEnter={() => journeyStore.setWorkflowFocus('figma')}
                  onMouseLeave={() => journeyStore.setWorkflowFocus(null)}
                  onFocus={() => journeyStore.setWorkflowFocus('figma')}
                  onBlur={() => journeyStore.setWorkflowFocus(null)}
                >
                  a clear job
                  <i className="about__handle about__handle--tl" aria-hidden="true" />
                  <i className="about__handle about__handle--tr" aria-hidden="true" />
                  <i className="about__handle about__handle--bl" aria-hidden="true" />
                  <i className="about__handle about__handle--br" aria-hidden="true" />
                </span>
              </span>
            </h2>

            <p className="about__copy">
              {profile.aboutParagraphs[0]} I am looking for a frontend or UI/UX internship where I
              can ship accessible product work from Figma to production.
            </p>

            <p className="about__school">
              Cebu Institute of Technology - University, Cebu City
            </p>
          </div>
        </div>

        <div className="about__right">
          <div className="about__portrait-wrap">
            <div className="about__nametag" aria-hidden="true">
              <span className="about__nametag-dot" />
              <span>Anton - Cebu City</span>
            </div>
            <SelectionFrame className="about__portrait-frame">
              <div className="about__portrait-clip">
                <span className="about__wire-portrait" aria-hidden="true" />
                <img
                  className="about__portrait"
                  src={profile.portrait.src}
                  alt={profile.portrait.alt}
                  width={profile.portrait.width}
                  height={profile.portrait.height}
                  loading="lazy"
                />
              </div>
            </SelectionFrame>
          </div>
        </div>
      </div>
    </section>
  )
}
