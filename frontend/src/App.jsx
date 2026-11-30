import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import './App.css'
import CornerToggles from './components/CornerToggles/CornerToggles'
import Nav from './components/Nav/Nav'
import Rail from './components/Rail/Rail'
import { profile, SECTIONS } from './data/profile'
import { SectionContext } from './data/SectionContext'
import About from './sections/About/About'
import Contact from './sections/Contact/Contact'
import Cover from './sections/Cover/Cover'
import Experience from './sections/Experience/Experience'
import Home from './sections/Home/Home'
import Projects from './sections/Projects/Projects'
import Skills from './sections/Skills/Skills'

const OPENING_SESSION_KEY = 'portfolio-opening-seen'

function hasSeenOpeningThisSession() {
  if (typeof window === 'undefined') return true
  try {
    return window.sessionStorage.getItem(OPENING_SESSION_KEY) === '1'
  } catch {
    return true
  }
}

function markOpeningSeen() {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(OPENING_SESSION_KEY, '1')
  } catch {
    // Ignore storage failures
  }
}

function getHashSectionIndex() {
  if (typeof window === 'undefined') return -1
  const hash = window.location.hash.replace('#', '')
  return SECTIONS.findIndex((sec) => sec.id === hash)
}

class SectionErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="section-view">
          <div className="section-view__inner">
            <p>Unable to render this section. Please reload the page.</p>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function App() {
  const [entered, setEntered] = useState(
    () => hasSeenOpeningThisSession() || getHashSectionIndex() >= 0
  )
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, getHashSectionIndex()))
  const [reachedIndex, setReachedIndex] = useState(0)
  const prefersReduced = useReducedMotion()

  const mainRef = useRef(null)
  const sectionTopsRef = useRef([])
  const activeIndexRef = useRef(activeIndex)
  const reachedIndexRef = useRef(reachedIndex)

  const scrollToSection = useCallback(
    (sectionId) => {
      const el = document.getElementById(sectionId)
      if (!el) return
      el.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      })
    },
    [prefersReduced]
  )

  const stepSection = useCallback(
    (delta) => {
      const nextIdx = Math.max(0, Math.min(SECTIONS.length - 1, activeIndexRef.current + delta))
      if (nextIdx !== activeIndexRef.current) {
        scrollToSection(SECTIONS[nextIdx].id)
      }
    },
    [scrollToSection]
  )

  const enterDashboard = useCallback(() => {
    markOpeningSeen()
    setEntered(true)
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' })
      document.getElementById('home-heading')?.focus({ preventScroll: true })
    })
  }, [])

  const replayOpening = useCallback(() => {
    try {
      window.sessionStorage.removeItem(OPENING_SESSION_KEY)
    } catch {
      // Ignore storage failures
    }
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/')
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    setEntered(false)
  }, [])

  useEffect(() => {
    if (!entered) return undefined

    let rafId = 0

    const measureTops = () => {
      sectionTopsRef.current = SECTIONS.map((sec) => {
        const el = document.getElementById(sec.id)
        return el ? el.getBoundingClientRect().top + window.scrollY : 0
      })
    }

    const syncFromScroll = () => {
      rafId = 0
      const tops = sectionTopsRef.current
      if (tops.length < SECTIONS.length) return

      const firstTop = tops[0]
      const lastTop = tops[tops.length - 1]
      const span = Math.max(1, lastTop - firstTop)
      const progress = Math.max(0, Math.min(1, (window.scrollY - firstTop) / span))

      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4))

      const stepSize = 1 / (SECTIONS.length - 1)
      const nextReached = Math.min(
        SECTIONS.length - 1,
        Math.floor((progress + 0.001) / stepSize)
      )
      if (nextReached !== reachedIndexRef.current) {
        reachedIndexRef.current = nextReached
        setReachedIndex(nextReached)
      }

      const probeY = window.scrollY + window.innerHeight * 0.25
      let nearest = 0
      let bestDist = Infinity
      for (let i = 0; i < tops.length; i += 1) {
        const d = Math.abs(tops[i] - probeY)
        if (d < bestDist) {
          bestDist = d
          nearest = i
        }
      }

      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest
        setActiveIndex(nearest)
        window.history.replaceState(null, '', `#${SECTIONS[nearest].id}`)
      }
    }

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncFromScroll)
      }
    }

    const onResizeOrLoad = () => {
      measureTops()
      syncFromScroll()
    }

    measureTops()
    syncFromScroll()

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResizeOrLoad).catch(() => {})
    }

    const imgs = mainRef.current ? Array.from(mainRef.current.querySelectorAll('img')) : []
    imgs.forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', onResizeOrLoad, { once: true })
      }
    })

    const ro = new ResizeObserver(onResizeOrLoad)
    if (mainRef.current) ro.observe(mainRef.current)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResizeOrLoad, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResizeOrLoad)
    }
  }, [entered])

  const contextValue = useMemo(
    () => ({
      activeSection: SECTIONS[activeIndex]?.id ?? 'home',
      navigateTo: scrollToSection,
      stepSection,
    }),
    [activeIndex, scrollToSection, stepSection]
  )

  if (!entered) {
    return (
      <>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <main id="main-content" tabIndex={-1}>
          <Cover onEnter={enterDashboard} />
        </main>
      </>
    )
  }

  const prevSection = activeIndex > 0 ? SECTIONS[activeIndex - 1] : null
  const nextSection = activeIndex < SECTIONS.length - 1 ? SECTIONS[activeIndex + 1] : null

  return (
    <SectionContext.Provider value={contextValue}>
      <div className="grain-overlay" aria-hidden="true">
        <svg className="grain-overlay__svg" xmlns="http://www.w3.org/2000/svg">
          <filter id="portfolio-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#portfolio-grain)" />
        </svg>
      </div>

      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <Nav
        activeIndex={activeIndex}
        reachedIndex={reachedIndex}
        onSelectSection={scrollToSection}
      />

      <CornerToggles
        canPrev={Boolean(prevSection)}
        canNext={Boolean(nextSection)}
        prevLabel={prevSection?.label}
        nextLabel={nextSection?.label}
      />

      <main ref={mainRef} id="main-content" tabIndex={-1}>
        <SectionErrorBoundary>
          <Home />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Contact />
        </SectionErrorBoundary>
      </main>

      <Rail label={profile.fullName} year={profile.year} onReplayOpening={replayOpening} />
    </SectionContext.Provider>
  )
}

export default App
