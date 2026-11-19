import { ArrowDown } from 'lucide-react'
import './hero-simple.css'

export default function HeroSimple() {
  return (
    <section className="hero-simple" id="home" aria-labelledby="hero-simple-title">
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
