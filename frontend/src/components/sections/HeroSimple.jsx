import { ArrowDown } from 'lucide-react'
import './hero-simple.css'

export default function HeroSimple() {
  return (
    <section className="hero-simple" id="home" aria-labelledby="hero-simple-title">
      <div className="hero-simple__inner">
        <p className="hero-simple__eyebrow">
          <span className="hero-simple__rule" aria-hidden="true" />
          <span>Frontend Developer &amp; UI/UX Designer</span>
          <span className="hero-simple__rule" aria-hidden="true" />
        </p>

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
          4th-year IT student at CIT-U (Avezero). Building intentional web interfaces from Figma
          wireframe to Spring Boot API.
        </p>

        <div className="hero-simple__actions">
          <a className="hero-simple__cta" href="#contact">
            Start a conversation
          </a>
          <a className="hero-simple__secondary" href="#projects">
            View projects
          </a>
        </div>

        <a className="hero-simple__status" href="#contact">
          <span className="hero-simple__status-dot" aria-hidden="true" />
          <span>Available for Internship</span>
        </a>
      </div>

      <a className="hero-simple__scroll" href="#about" aria-label="Scroll to About section">
        <span>Scroll to explore</span>
        <ArrowDown size={15} aria-hidden="true" />
      </a>
    </section>
  )
}
