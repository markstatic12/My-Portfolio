import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './App.css'
import BackgroundScene from './components/background/BackgroundScene'
import ContactSection from './components/contact/ContactSection'
import MatchFlowOverlay from './components/intro/MatchFlowOverlay'
import CrosshairCursor from './components/layout/CrosshairCursor'
import Navbar from './components/layout/navbar'
import SectionRail from './components/layout/SectionRail'
import SettingsPanel from './components/layout/SettingsPanel'
import AboutSimple from './components/sections/AboutSimple'
import GoalsSimple from './components/sections/GoalsSimple'
import HeroSimple from './components/sections/HeroSimple'
import ProjectsSimple from './components/sections/ProjectsSimple'
import SkillsSimple from './components/sections/SkillsSimple'
import NotFoundState from './components/states/NotFoundState'
import { PORTFOLIO_SECTIONS } from './data/sectionsMeta'
import { playUiClick } from './lib/audio'
import {
  applySettingsToRoot,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
} from './lib/settings'

const MATCH_SEEN_KEY = 'portfolio-match-seen-at'
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

function hasRecentCompletion() {
  if (typeof window === 'undefined') return false
  try {
    const seenAt = Number(window.localStorage.getItem(MATCH_SEEN_KEY) || 0)
    return Boolean(seenAt && Date.now() - seenAt < SEVEN_DAYS_MS)
  } catch {
    return false
  }
}

function getSystemMotionReduced() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function App() {
  const [introOpen, setIntroOpen] = useState(() => !hasRecentCompletion())
  const [introRunId, setIntroRunId] = useState(0)
  const [wipingToDashboard, setWipingToDashboard] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const [activeSectionId, setActiveSectionId] = useState('home')
  const [activeTool, setActiveTool] = useState(null)
  const [systemReduced, setSystemReduced] = useState(getSystemMotionReduced)
  const [isNotFound, setIsNotFound] = useState(() => {
    if (typeof window === 'undefined') return false
    const path = window.location.pathname
    return path !== '/' && path !== '/index.html'
  })
  const shellRef = useRef(null)
  const mainRef = useRef(null)
  const settingsTriggerRef = useRef(null)

  useLayoutEffect(() => {
    const bootEl = document.getElementById('match-boot-frame')
    if (bootEl) bootEl.remove()
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setSystemReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    applySettingsToRoot(settings)
  }, [settings])

  useEffect(() => {
    if (isNotFound) return undefined
    const elements = PORTFOLIO_SECTIONS.map((sec) => document.getElementById(sec.id)).filter(
      (el) => el !== null
    )
    if (elements.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length > 0) {
          setActiveSectionId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-30% 0px -45% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [isNotFound])

  useEffect(() => {
    if (settings.muted) return undefined
    const handleGlobalClick = (event) => {
      const target = event.target instanceof Element ? event.target.closest('button, a') : null
      if (!target) return
      playUiClick({ muted: settings.muted, volume: settings.volume })
    }
    document.addEventListener('click', handleGlobalClick, { passive: true })
    return () => document.removeEventListener('click', handleGlobalClick)
  }, [settings.muted, settings.volume])

  useEffect(() => {
    const el = shellRef.current
    if (!el) return
    if (introOpen) {
      el.setAttribute('inert', '')
      el.setAttribute('aria-hidden', 'true')
    } else {
      el.removeAttribute('inert')
      el.removeAttribute('aria-hidden')
    }
  }, [introOpen])

  const finishIntro = useCallback(() => {
    try {
      window.localStorage.setItem(MATCH_SEEN_KEY, String(Date.now()))
    } catch {
      // Ignore storage errors
    }
    setIntroOpen(false)
    requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true })
    })
  }, [])

  const runDashboardTransition = useCallback(() => {
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      settings.motion === 'reduced' ||
      settings.motion === 'off'

    if (reduced) {
      finishIntro()
      return
    }
    setWipingToDashboard(true)
    window.setTimeout(() => {
      if (typeof document !== 'undefined' && 'startViewTransition' in document) {
        document.startViewTransition(() => {
          finishIntro()
        })
      } else {
        finishIntro()
      }
    }, 330)
    window.setTimeout(() => {
      setWipingToDashboard(false)
    }, 740)
  }, [finishIntro, settings.motion])

  const handleComplete = useCallback(() => {
    runDashboardTransition()
  }, [runDashboardTransition])

  const handleSkip = useCallback(() => {
    runDashboardTransition()
  }, [runDashboardTransition])

  const handleReplayIntro = useCallback(() => {
    try {
      window.localStorage.removeItem(MATCH_SEEN_KEY)
    } catch {
      // Ignore storage errors
    }
    setIntroRunId((n) => n + 1)
    setIntroOpen(true)
  }, [])

  const handleUpdateSettings = useCallback((patch) => {
    setSettings((prev) => saveSettings({ ...prev, ...patch }))
  }, [])

  const handleResetSettings = useCallback(() => {
    setSettings(saveSettings(DEFAULT_SETTINGS))
  }, [])

  const reducedMotion = systemReduced || settings.motion !== 'system'

  return (
    <>
      {wipingToDashboard && <div className="match-flow__wipe-curtain" aria-hidden="true" />}
      <CrosshairCursor
        enabled={settings.crosshairEnabled && !introOpen}
        motion={settings.motion}
      />
      {introOpen && (
        <MatchFlowOverlay
          key={introRunId}
          isOpen={introOpen}
          onComplete={handleComplete}
          onSkip={handleSkip}
          muted={settings.muted}
          volume={settings.volume}
          onToggleMute={() => handleUpdateSettings({ muted: !settings.muted })}
          motionSetting={settings.motion}
        />
      )}
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        triggerRef={settingsTriggerRef}
        settings={settings}
        onUpdate={handleUpdateSettings}
        onReset={handleResetSettings}
        onReplayIntro={handleReplayIntro}
      />

      <BackgroundScene
        variant="fixed"
        reducedMotion={reducedMotion}
        interactive={!reducedMotion && !introOpen}
      />

      <div ref={shellRef} className="app-content-frame">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Navbar
          settingsOpen={settingsOpen}
          onToggleSettings={() => setSettingsOpen((prev) => !prev)}
          settingsTriggerRef={settingsTriggerRef}
          activeSectionId={activeSectionId}
        />
        {!isNotFound && <SectionRail activeId={activeSectionId} />}
        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="portfolio-shell"
          aria-label="Portfolio"
        >
          {isNotFound ? (
            <NotFoundState
              onReturnHome={() => {
                window.history.pushState(null, '', '/#home')
                setIsNotFound(false)
              }}
            />
          ) : (
            <>
              <HeroSimple />
              <AboutSimple />
              <SkillsSimple activeTool={activeTool} onSelectTool={setActiveTool} />
              <ProjectsSimple
                activeTool={activeTool}
                onClearTool={() => setActiveTool(null)}
                reducedMotion={reducedMotion}
              />
              <GoalsSimple />
              <ContactSection />
            </>
          )}
        </main>
        <footer className="site-footer">
          <div className="site-footer__inner">
            <p className="site-footer__copy">
              Mark Anton Ledesma Camoro (Avezero) — Frontend Developer and UI/UX Designer.
            </p>
            <p className="site-footer__legal">
              Fan-inspired design. Not affiliated with Riot Games.
            </p>
          </div>
        </footer>
      </div>
    </>
  )
}

export default App
