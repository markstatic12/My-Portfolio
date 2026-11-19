export default function HeroActions() {
  return (
    <div className="hero-actions" aria-label="Primary actions">
      <a className="hero-button hero-button--primary" href="#projects">
        View My Work
      </a>
      {/* TODO: Add public/resume.pdf before launch */}
      <a className="hero-button hero-button--secondary" href="/resume.pdf" download>
        Download Resume
      </a>
    </div>
  )
}
