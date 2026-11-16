import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './App.css'
import BackgroundScene from './components/background/BackgroundScene'
import ContactSection from './components/contact/ContactSection'
import ScrollExpandHero from './components/hero/ScrollExpandHero'
import MatchFlowOverlay from './components/intro/MatchFlowOverlay'
import CrosshairCursor from './components/layout/CrosshairCursor'
import Navbar from './components/layout/navbar'
import SettingsPanel from './components/layout/SettingsPanel'
import MapSection from './components/map/MapSection'
import NotFoundState from './components/states/NotFoundState'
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

function getSaveDataEnabled() {
  if (typeof navigator === 'undefined') return false
  return Boolean(navigator.connection && navigator.connection.saveData)
}

function App() {
  const [introOpen, setIntroOpen] = useState(() => !hasRecentCompletion())
  const [introRunId, setIntroRunId] = useState(0)
  const [heroEnterKey, setHeroEnterKey] = useState(0)
  const [wipingToDashboard, setWipingToDashboard] = useState(false)
  const [orchestrateHero, setOrchestrateHero] = useState(() => hasRecentCompletion())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const [activeMapNav, setActiveMapNav] = useState(null)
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

  const finishIntro = useCallback((shouldOrchestrate) => {
    try {
      window.localStorage.setItem(MATCH_SEEN_KEY, String(Date.now()))
    } catch {
      // Ignore storage errors
    }
    setOrchestrateHero(shouldOrchestrate)
    if (shouldOrchestrate) {
      setHeroEnterKey((k) => k + 1)
    }
    setIntroOpen(false)
    requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true })
    })
  }, [])

  const runDashboardTransition = useCallback(
    (shouldOrchestrate) => {
      const reduced =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        settings.motion === 'reduced' ||
        settings.motion === 'off'

      if (reduced) {
        finishIntro(false)
        return
      }
      setWipingToDashboard(true)
      window.setTimeout(() => {
        if (typeof document !== 'undefined' && 'startViewTransition' in document) {
          document.startViewTransition(() => {
            finishIntro(shouldOrchestrate)
          })
        } else {
          finishIntro(shouldOrchestrate)
        }
      }, 330)
      window.setTimeout(() => {
        setWipingToDashboard(false)
      }, 740)
    },
    [finishIntro, settings.motion]
  )

  const handleComplete = useCallback(
    (shouldOrchestrate) => {
      runDashboardTransition(shouldOrchestrate)
    },
    [runDashboardTransition]
  )

  const handleSkip = useCallback(() => {
    runDashboardTransition(true)
  }, [runDashboardTransition])

  const handleReplayIntro = useCallback(() => {
    try {
      window.localStorage.removeItem(MATCH_SEEN_KEY)
    } catch {
      // Ignore storage errors
    }
    setOrchestrateHero(false)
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
  const saveData = getSaveDataEnabled()
  const scrollExpandEnabled =
    !reducedMotion && settings.scrollExperience !== 'standard' && !saveData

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
        <a className="skip-link" href="#contact">
          Skip to contact
        </a>
        <Navbar
          settingsOpen={settingsOpen}
          onToggleSettings={() => setSettingsOpen((prev) => !prev)}
          settingsTriggerRef={settingsTriggerRef}
          activeMapNav={activeMapNav}
        />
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
              <ScrollExpandHero
                key={heroEnterKey}
                enabled={scrollExpandEnabled}
                reducedMotion={reducedMotion}
                orchestrate={orchestrateHero}
              />
              <MapSection
                reducedMotion={reducedMotion}
                standardView={settings.scrollExperience === 'standard'}
                onActiveNavChange={setActiveMapNav}
              />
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
