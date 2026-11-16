import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import AboutSection from './components/about/AboutSection'
import TechLoopDivider from './components/about/TechLoopDivider'
import HeroSection from './components/hero/HeroSection'
import AgentSelectIntro from './components/intro/AgentSelectIntro'
import CrosshairCursor from './components/layout/CrosshairCursor'
import Navbar from './components/layout/navbar'
import SettingsPanel from './components/layout/SettingsPanel'
import ProjectsSection from './components/projects/ProjectsSection'
import SkillsSection from './components/skills/SkillsSection'
import {
  applySettingsToRoot,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
} from './lib/settings'

const INTRO_SESSION_KEY = 'portfolio-intro-seen'

function getInitialIntroOpen() {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1'
  } catch {
    return false
  }
}

function App() {
  const [introOpen, setIntroOpen] = useState(getInitialIntroOpen)
  const [orchestrateHero, setOrchestrateHero] = useState(false)
  const [activeTool, setActiveTool] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const shellRef = useRef(null)
  const mainRef = useRef(null)
  const settingsTriggerRef = useRef(null)

  useEffect(() => {
    applySettingsToRoot(settings)
  }, [settings])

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

  const closeIntro = useCallback((shouldOrchestrate) => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1')
    } catch {
      // Ignore storage errors
    }
    setOrchestrateHero(shouldOrchestrate)
    setIntroOpen(false)
    requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true })
    })
  }, [])

  const handleLockIn = useCallback(() => {
    closeIntro(true)
  }, [closeIntro])

  const handleSkipIntro = useCallback(() => {
    closeIntro(false)
  }, [closeIntro])

  const handleUpdateSettings = useCallback((patch) => {
    setSettings((prev) => saveSettings({ ...prev, ...patch }))
  }, [])

  const handleResetSettings = useCallback(() => {
    setSettings(saveSettings(DEFAULT_SETTINGS))
  }, [])

  return (
    <>
      <CrosshairCursor
        enabled={settings.crosshairEnabled && !introOpen}
        motion={settings.motion}
      />
      <AgentSelectIntro
        isOpen={introOpen}
        onLockIn={handleLockIn}
        onSkip={handleSkipIntro}
      />
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        triggerRef={settingsTriggerRef}
        settings={settings}
        onUpdate={handleUpdateSettings}
        onReset={handleResetSettings}
      />
      <div ref={shellRef} className="app-content-frame">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Navbar
          settingsOpen={settingsOpen}
          onToggleSettings={() => setSettingsOpen((prev) => !prev)}
          settingsTriggerRef={settingsTriggerRef}
        />
        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="portfolio-shell"
          aria-label="Portfolio"
        >
          <section className="hero-stage" aria-label="Portfolio hero">
            <div className="hero-tactical-grid" aria-hidden="true" />
            <header className="hero-content">
              <HeroSection orchestrate={orchestrateHero} />
            </header>
          </section>
          <TechLoopDivider />
          <AboutSection />
          <SkillsSection activeTool={activeTool} onSelectTool={setActiveTool} />
          <ProjectsSection activeTool={activeTool} onClearTool={() => setActiveTool(null)} />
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
