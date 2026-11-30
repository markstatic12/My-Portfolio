import { Component, useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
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
import Projects from './sections/Projects/Projects'
import Skills from './sections/Skills/Skills'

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

function getInitialSection() {
  if (typeof window === 'undefined') return 'about'
  const hash = window.location.hash.replace('#', '')
  if (SECTIONS.some((sec) => sec.id === hash)) return hash
  return hasSeenOpeningThisSession() ? 'about' : 'cover'
}

const SECTION_MAP = {
  cover: Cover,
  about: About,
  skills: Skills,
  projects: Projects,
  experience: Experience,
  contact: Contact,
}

const sectionVariants = {
  enter: ({ dir, reduced }) => (reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: dir * 12 }),
  center: { opacity: 1, y: 0 },
  exit: ({ dir, reduced }) => (reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: dir * -12 }),
}

function App() {
  const [navState, setNavState] = useState(() => ({
    section: getInitialSection(),
    direction: 1,
  }))
  const activeSection = navState.section
  const prefersReduced = useReducedMotion()

  const focusSectionHeading = useCallback((sectionId) => {
    requestAnimationFrame(() => {
      const heading = document.querySelector(`#${sectionId} h1, #${sectionId} h2`)
      if (heading instanceof HTMLElement) {
        heading.focus({ preventScroll: true })
      }
    })
  }, [])

  const navigateTo = useCallback(
    (sectionId) => {
      const nextIndex = SECTIONS.findIndex((sec) => sec.id === sectionId)
      if (nextIndex < 0) return
      setNavState((prev) => {
        const prevIndex = SECTIONS.findIndex((sec) => sec.id === prev.section)
        const dir = nextIndex >= prevIndex ? 1 : -1
        return { section: sectionId, direction: dir }
      })
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', `#${sectionId}`)
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
      focusSectionHeading(sectionId)
    },
    [focusSectionHeading]
  )

  const stepSection = useCallback(
    (delta) => {
      const idx = SECTIONS.findIndex((sec) => sec.id === activeSection)
      const nextIdx = Math.max(0, Math.min(SECTIONS.length - 1, idx + delta))
      if (nextIdx !== idx) {
        navigateTo(SECTIONS[nextIdx].id)
      }
    },
    [activeSection, navigateTo]
  )

  useEffect(() => {
    const onHashOrPop = () => {
      const target = getInitialSection()
      setNavState((prev) => {
        const prevIndex = SECTIONS.findIndex((sec) => sec.id === prev.section)
        const nextIndex = SECTIONS.findIndex((sec) => sec.id === target)
        return { section: target, direction: nextIndex >= prevIndex ? 1 : -1 }
      })
    }
    window.addEventListener('hashchange', onHashOrPop)
    window.addEventListener('popstate', onHashOrPop)
    return () => {
      window.removeEventListener('hashchange', onHashOrPop)
      window.removeEventListener('popstate', onHashOrPop)
    }
  }, [])

  const enterDashboard = useCallback(() => {
    markOpeningSeen()
    navigateTo('about')
  }, [navigateTo])

  const contextValue = useMemo(
    () => ({ activeSection, navigateTo, stepSection }),
    [activeSection, navigateTo, stepSection]
  )

  const activeIndex = SECTIONS.findIndex((sec) => sec.id === activeSection)
  const prevSection = activeIndex > 0 ? SECTIONS[activeIndex - 1] : null
  const nextSection = activeIndex < SECTIONS.length - 1 ? SECTIONS[activeIndex + 1] : null
  const progress = (activeIndex + 1) / SECTIONS.length
  const ActiveComponent = SECTION_MAP[activeSection] ?? Cover

  const isOpening = activeSection === 'cover'

  return (
    <SectionContext.Provider value={contextValue}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      {!isOpening && <Nav />}
      {!isOpening && (
        <CornerToggles
          canPrev={Boolean(prevSection)}
          canNext={Boolean(nextSection)}
          prevLabel={prevSection?.label}
          nextLabel={nextSection?.label}
        />
      )}

      <main id="main-content" tabIndex={-1}>
        <SectionErrorBoundary key={activeSection}>
          <AnimatePresence mode="wait" custom={{ dir: navState.direction, reduced: Boolean(prefersReduced) }}>
            <motion.div
              key={activeSection}
              custom={{ dir: navState.direction, reduced: Boolean(prefersReduced) }}
              variants={sectionVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.34, ease: [0.2, 0.8, 0.2, 1] }
              }
            >
              {isOpening ? (
                <Cover onEnter={enterDashboard} />
              ) : (
                <ActiveComponent />
              )}
            </motion.div>
          </AnimatePresence>
        </SectionErrorBoundary>
      </main>

      {!isOpening && <Rail label={profile.fullName} year={profile.year} progress={progress} />}
    </SectionContext.Provider>
  )
}

export default App
