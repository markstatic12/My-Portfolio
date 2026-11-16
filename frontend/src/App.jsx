import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import AboutSection from './components/about/AboutSection'
import TechLoopDivider from './components/about/TechLoopDivider'
import DarkVeil from './components/effects/DarkVeil'
import HeroSection from './components/hero/HeroSection'
import AgentSelectIntro from './components/intro/AgentSelectIntro'
import Navbar from './components/layout/navbar'
import ProjectsSection from './components/projects/ProjectsSection'
import SkillsSection from './components/skills/SkillsSection'

const INTRO_SESSION_KEY = 'portfolio-intro-seen'

function getInitialIntroOpen() {
  if (typeof window === 'undefined') return false
  return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1'
}

function App() {
  const [introOpen, setIntroOpen] = useState(getInitialIntroOpen)
  const [orchestrateHero, setOrchestrateHero] = useState(false)
  const [activeTool, setActiveTool] = useState(null)
  const shellRef = useRef(null)
  const mainRef = useRef(null)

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
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1')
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

  return (
    <>
      <AgentSelectIntro
        isOpen={introOpen}
        onLockIn={handleLockIn}
        onSkip={handleSkipIntro}
      />
      <div ref={shellRef} className="app-content-frame">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Navbar />
        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="portfolio-shell"
          aria-label="Portfolio"
        >
          <section className="hero-stage" aria-label="Portfolio hero">
            <div className="hero-veil" aria-hidden="true">
              <DarkVeil
                hueShift={0}
                noiseIntensity={0.02}
                scanlineIntensity={0}
                speed={2.5}
                scanlineFrequency={0}
                warpAmount={0.15}
                resolutionScale={1}
              />
            </div>
            <header className="hero-content">
              <HeroSection orchestrate={orchestrateHero} />
            </header>
          </section>
          <TechLoopDivider />
          <AboutSection />
          <SkillsSection activeTool={activeTool} onSelectTool={setActiveTool} />
          <ProjectsSection activeTool={activeTool} onClearTool={() => setActiveTool(null)} />
        </main>
      </div>
    </>
  )
}

export default App
