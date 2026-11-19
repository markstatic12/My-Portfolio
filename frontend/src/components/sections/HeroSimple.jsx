import { useEffect, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import GradientASCII from '../GradientASCII'
import './hero-simple.css'

const ASCII_COLORS = ['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']

export default function HeroSimple({ reducedMotion = false }) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const onChange = () => setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <section className="hero-simple" id="home" aria-labelledby="hero-simple-title">
      <div className="hero-simple__bg" aria-hidden="true">
        <div className="hero-simple__ascii-wrap">
          <GradientASCII
            colors={ASCII_COLORS}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={isMobile ? 22 : 18}
            density={isMobile ? 0.6 : 0.8}
            glyphOpacity={0.42}
            glow={0.08}
            depthOfField={0}
            flicker={reducedMotion ? 0 : 0.2}
            softness={0.5}
            scale={1}
            flow={reducedMotion ? 0 : 0.5}
            speed={1}
            gradientOpacity={0.48}
            grain={0.08}
            variation={0}
            mouseInteraction={!reducedMotion}
            scrambleRadius={0.1}
            clickEffect="wave"
            intro={!reducedMotion}
            lightMode={false}
          />
        </div>
        <div className="hero-simple__scrim" />
      </div>

      <div className="hero-simple__inner">
        <a className="hero-simple__status" href="#contact">
          <span className="hero-simple__status-dot" aria-hidden="true" />
          <span>Available for Internship</span>
        </a>

        <p className="hero-simple__eyebrow">Frontend Developer &amp; UI/UX Designer</p>

        <h1 id="hero-simple-title" className="hero-simple__title">
          Mark Anton
          <span className="hero-simple__title-accent">Camoro</span>
        </h1>

        <p className="hero-simple__terminal">
          <span className="hero-simple__prompt" aria-hidden="true">
            &gt;
          </span>{' '}
          designing flows, building interfaces, connecting data
        </p>

        <p className="hero-simple__subcopy">
          4th-year IT student at CIT-U crafting responsive React interfaces, design systems, and
          Spring Boot APIs.
        </p>

        <div className="hero-simple__actions">
          <a className="hero-simple__cta" href="#contact">
            Start a conversation
          </a>
          <a className="hero-simple__secondary" href="#projects">
            Explore projects
          </a>
        </div>
      </div>

      <a className="hero-simple__scroll" href="#about" aria-label="Scroll to About section">
        <span>Scroll to explore</span>
        <ArrowDown size={15} aria-hidden="true" />
      </a>
    </section>
  )
}
