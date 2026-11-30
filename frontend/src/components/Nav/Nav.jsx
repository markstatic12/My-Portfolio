import { SECTIONS } from '../../data/profile'
import { useSectionNav } from '../../data/SectionContext'
import './Nav.css'

export default function Nav() {
  const { activeSection, navigateTo } = useSectionNav()

  return (
    <header className="site-nav">
      <nav className="site-nav__inner" aria-label="Primary navigation">
        <ul className="site-nav__list">
          {SECTIONS.map((sec) => {
            const isActive = sec.id === activeSection
            return (
              <li key={sec.id} className="site-nav__item">
                <a
                  href={`#${sec.id}`}
                  className={`site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    navigateTo(sec.id)
                  }}
                >
                  <span className="site-nav__num" aria-hidden="true">
                    {sec.num}
                  </span>
                  <span>{sec.label}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
