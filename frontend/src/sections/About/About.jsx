import { useEffect, useRef, useState } from 'react'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame'
import { profile } from '../../data/profile'
import { journeyStore, useJourney } from '../../scene3d/journeyStore'
import { aboutIntroPlayed, playAboutIntro } from '../../components/TravelingFrame/aboutIntro'
import './About.css'

export default function About() {
  const { workflowFocus } = useJourney()
  const sectionRef = useRef(null)
  const [revealState, setRevealState] = useState(() => {
    if (typeof window === 'undefined') return 'wire'
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'revealed'
      : 'wire'
  }) // 'wire' | 'revealing' | 'revealed'
  const initialReveal = useRef(revealState)
  const [scripted, setScripted] = useState(false)
  const introCancel = useRef(null)

  // Start the reveal the first time the section scrolls into view.
  useEffect(() => {
    const el = sectionRef.current
    if (!el || initialReveal.current !== 'wire') return undefined
    // About renders as a page section (fallback), so observe the viewport.
    const root = null
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect()
          setRevealState('revealing')
        }
      },
      { root, threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (revealState !== 'revealing') return undefined
    const t = window.setTimeout(() => setRevealState('revealed'), 1800)
    return () => window.clearTimeout(t)
  }, [revealState])

  // Scripted intro (once per page load): the Mark cursor drags a marquee
  // over the portrait, revealing the photo inside it, then clicks the
  // phrase. Same overlay conditions as TravelingFrame (not on mobile or
  // under reduced motion).
  useEffect(() => {
    if (revealState !== 'revealing' || aboutIntroPlayed()) return undefined
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const mobile = window.matchMedia?.('(max-width: 768px)').matches
    const el = sectionRef.current
    const portrait = el?.querySelector('.about__portrait-frame')
    const phrase = el?.querySelector('.about__phrase')
    if (reduced || mobile || !portrait || !phrase) return undefined

    setScripted(true)
    el.style.setProperty('--portrait-reveal', '0')
    // Start immediately on the next frame so there is no flicker before the
    // scripted marquee begins.
    const delay = window.setTimeout(() => {
      introCancel.current = playAboutIntro({
        portrait,
        phrase,
        phraseSelector: '#about .about__phrase',
        onDrag: (p) => el.style.setProperty('--portrait-reveal', p.toFixed(4)),
        isVisible: () => {
          const r = el.getBoundingClientRect()
          return r.bottom > 80 && r.top < window.innerHeight - 80
        },
        onDone: () => setScripted(false),
      })
    }, 60)
    return () => window.clearTimeout(delay)
    // Runs once when the reveal starts; the sequence owns itself after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealState === 'revealing'])

  useEffect(() => () => introCancel.current?.(), [])

  // Measure real spacing between the headline/portrait/copy once the layout
  // has settled so the guide chips show live px values rather than hardcoded
  // numbers.
  useEffect(() => {
    if (revealState !== 'revealed') return undefined
    const el = sectionRef.current
    if (!el) return undefined
    const update = () => {
      const grid = el.querySelector('.about__grid')
      const phrase = el.querySelector('.about__phrase')
      const portrait = el.querySelector('.about__portrait-frame')
      const copy = el.querySelector('.about__copy')
      if (!grid || !phrase || !portrait || !copy) return
      const gr = grid.getBoundingClientRect()
      const pr = phrase.getBoundingClientRect()
      const po = portrait.getBoundingClientRect()
      const cp = copy.getBoundingClientRect()
      const gapX = Math.max(0, Math.round(po.left - pr.right))
      const gapY = Math.max(0, Math.round(cp.top - pr.bottom))
      const guideXLeft = (pr.right + po.left) / 2 - gr.left
      const guideXTop = (pr.top + pr.bottom) / 2 - gr.top
      const guideYLeft = (pr.left + pr.right) / 2 - gr.left
      const guideYTop = (pr.bottom + cp.top) / 2 - gr.top
      el.style.setProperty('--about-gap-x', `${gapX}px`)
      el.style.setProperty('--about-gap-y', `${gapY}px`)
      el.style.setProperty('--about-guide-x-left', `${Math.round(guideXLeft)}px`)
      el.style.setProperty('--about-guide-x-top', `${Math.round(guideXTop)}px`)
      el.style.setProperty('--about-guide-y-left', `${Math.round(guideYLeft)}px`)
      el.style.setProperty('--about-guide-y-top', `${Math.round(guideYTop)}px`)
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
      className={`section-view about is-${revealState}${scripted ? ' is-scripted' : ''}`}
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
