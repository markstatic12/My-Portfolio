import BorderGlow from '../ui/BorderGlow'
import './navbar.css'

const navItems = ['Home', 'About', 'Skills', 'Projects', 'Experience', 'Goals', 'Contact']

export default function Navbar() {
  return (
    <nav className="navbar" aria-label="Primary navigation">
      <div className="navbar__inner">
        <a className="navbar__brand" href="#home" aria-label="Mark Camoro home">
          MC<span>.</span>
        </a>

        <div className="navbar__links" aria-label="Portfolio sections">
          {navItems.map((item) => (
            <a
              className={`navbar__link${item === 'Home' ? ' navbar__link--active' : ''}`}
              href={`#${item.toLowerCase()}`}
              key={item}
            >
              {item}
            </a>
          ))}
        </div>

        <div className="navbar__actions">
          <BorderGlow
            className="navbar__button-glow navbar__button-glow--theme"
            edgeSensitivity={18}
            glowColor="263 90 72"
            backgroundColor="rgba(8, 6, 14, 0.42)"
            borderRadius={999}
            glowRadius={18}
            glowIntensity={0.72}
            coneSpread={18}
            colors={['#8b5cf6', '#c4b5fd', '#6d28d9']}
            fillOpacity={0.18}
          >
            <button className="navbar__theme" type="button" aria-label="Toggle theme">
              Theme
            </button>
          </BorderGlow>
          <BorderGlow
            className="navbar__button-glow navbar__button-glow--cta"
            edgeSensitivity={16}
            glowColor="263 92 76"
            backgroundColor="rgba(12, 8, 22, 0.68)"
            borderRadius={999}
            glowRadius={22}
            glowIntensity={0.95}
            coneSpread={20}
            animated
            colors={['#7c3aed', '#c4b5fd', '#8b5cf6']}
            fillOpacity={0.28}
          >
            <a className="navbar__cta" href="#contact">
              Let's Talk
            </a>
          </BorderGlow>
        </div>
      </div>
    </nav>
  )
}
