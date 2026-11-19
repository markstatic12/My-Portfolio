import { PORTFOLIO_SECTIONS } from '../../data/sectionsMeta'
import './navbar.css'

type NavbarProps = {
  activeSectionId?: string
}

export default function Navbar({ activeSectionId = 'home' }: NavbarProps) {
  const activeMeta =
    PORTFOLIO_SECTIONS.find((sec) => sec.id === activeSectionId) ?? PORTFOLIO_SECTIONS[0]

  return (
    <header className="navbar" aria-label="Site header">
      <div className="navbar__inner">
        <span className="navbar__counter" aria-hidden="true">
          <strong>{activeMeta.num}</strong> / 0{PORTFOLIO_SECTIONS.length}
        </span>

        <p className="navbar__current" aria-live="polite">
          <span className="navbar__current-diamond" aria-hidden="true" />
          <span>{activeMeta.label}</span>
        </p>

        <a className="navbar__brand" href="#home" aria-label="avzeroo home">
          avzeroo<span>.</span>
        </a>
      </div>
    </header>
  )
}
