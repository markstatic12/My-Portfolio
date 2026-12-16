import { Component, lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import './App.css'
import Rail from './components/Rail/Rail'
import TravelingFrame from './components/TravelingFrame/TravelingFrame'
import { profile, SECTIONS } from './data/profile'
import { SectionContext } from './data/SectionContext'
import { journeyStore, useJourney } from './scene3d/journeyStore'
import { preloadCity } from './scene3d/cityJourney.js'
import About from './sections/About/About'
import RoomAbout from './sections/About/RoomAbout'
import Contact from './sections/Contact/Contact'
import RoomContact from './sections/Contact/RoomContact'
import Cover from './sections/Cover/Cover'
import Experience from './sections/Experience/Experience'
import Home from './sections/Home/Home'
import Projects from './sections/Projects/Projects'
import RoomSkills from './sections/Skills/RoomSkills'
import Skills from './sections/Skills/Skills'

const loadLaptopJourney = () => import('./scene3d/LaptopJourney.jsx')
const LaptopJourney = lazy(loadLaptopJourney)

if (typeof window !== 'undefined') {
  preloadCity()
  loadLaptopJourney().catch(() => {})
}

// Only Projects and Experience live inside the laptop (LaptopSite). About and
// Skills live in the 3D room on the way in; Contact is the room again on the
// way out. This list is used by the stacked fallback.
const JOURNEY_WINDOWS = [
  { id: 'projects', title: 'Projects', content: <Projects /> },
  { id: 'experience', title: 'Experience', content: <Experience /> },
]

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
  const hash = window.location.hash.replace('#', '').split('/')[0]
  return SECTIONS.findIndex((sec) => sec.id === hash)
}

// The journey shows RoomAbout / RoomSkills over the 3D room; the stacked
// fallback (no WebGL or reduced motion) shows the full About and Skills sections.
function JourneyAbout() {
  const { mode } = useJourney()
  return mode === 'fallback' ? <About /> : <RoomAbout />
}

// Contact sits in the room after the laptop; the fallback shows it as
// fallbackTail instead.
function JourneyContact() {
  const { mode } = useJourney()
  return mode === 'fallback' ? null : <RoomContact />
}

function JourneySkills() {
  const { mode } = useJourney()
  return mode === 'fallback' ? <Skills /> : <RoomSkills />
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
  const [coverMounted, setCoverMounted] = useState(() => !entered)
  const { activeIndex, mode } = useJourney()
  const prefersReduced = useReducedMotion()

  const scrollToSection = useCallback(
    (sectionId) => {
      const idx = SECTIONS.findIndex((sec) => sec.id === sectionId)
      if (mode === 'journey' && idx >= 0) {
        journeyStore.goTo(idx)
        return
      }
      const el = document.getElementById(sectionId)
      if (!el) return
      el.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      })
    },
    [mode, prefersReduced]
  )

  const stepSection = useCallback(
    (delta) => {
      const nextIdx = Math.max(0, Math.min(SECTIONS.length - 1, activeIndex + delta))
      if (nextIdx !== activeIndex) {
        scrollToSection(SECTIONS[nextIdx].id)
      }
    },
    [activeIndex, scrollToSection]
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
    setCoverMounted(true)
    setEntered(false)
  }, [])

  const contextValue = useMemo(
    () => ({
      activeSection: SECTIONS[activeIndex]?.id ?? 'home',
      navigateTo: scrollToSection,
      stepSection,
    }),
    [activeIndex, scrollToSection, stepSection]
  )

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

      <main
        id="main-content"
        tabIndex={-1}
        inert={!entered || undefined}
        aria-hidden={!entered || undefined}
      >
        <SectionErrorBoundary>
          <Suspense
            fallback={
              <div
                style={{ background: 'var(--bg)', minHeight: '100dvh' }}
                aria-hidden="true"
              />
            }
          >
            <LaptopJourney
              home={<Home revealed={entered} />}
              about={<JourneyAbout />}
              skills={<JourneySkills />}
              contact={<JourneyContact />}
              windows={JOURNEY_WINDOWS}
              fallbackTail={<Contact />}
              coverActive={!entered}
            />
          </Suspense>
        </SectionErrorBoundary>
      </main>

      {entered && mode !== 'overview' && mode !== 'focused' && (
        <Rail label={profile.fullName} onReplayOpening={replayOpening} />
      )}

      <TravelingFrame />

      {coverMounted && (
        <Cover
          exiting={entered}
          onEnter={enterDashboard}
          onExited={() => setCoverMounted(false)}
        />
      )}
    </SectionContext.Provider>
  )
}

export default App
