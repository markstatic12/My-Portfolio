import './App.css'
import AboutSection from './components/about/AboutSection'
import TechLoopDivider from './components/about/TechLoopDivider'
import DarkVeil from './components/effects/DarkVeil'
import HeroSection from './components/hero/HeroSection'
import Navbar from './components/layout/navbar'
import SkillsSection from './components/skills/SkillsSection'

function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="portfolio-shell" aria-label="Portfolio">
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
            <HeroSection />
          </header>
        </section>
        <TechLoopDivider />
        <AboutSection />
        <SkillsSection />
      </main>
    </>
  )
}

export default App
