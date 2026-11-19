import { PORTFOLIO_SECTIONS } from '../../data/sectionsMeta'
import './section-rail.css'

export default function SectionRail({ activeId = 'home' }) {
  return (
    <nav className="section-rail" aria-label="Section progress">
      <div className="section-rail__track" aria-hidden="true" />
      <ul className="section-rail__list">
        {PORTFOLIO_SECTIONS.map((sec) => {
          const isActive = sec.id === activeId
          return (
            <li key={sec.id} className="section-rail__item">
              <a
                href={`#${sec.id}`}
                className={`section-rail__link${isActive ? ' section-rail__link--active' : ''}`}
                aria-label={`${sec.num} ${sec.label}`}
                aria-current={isActive ? 'location' : undefined}
              >
                <span className="section-rail__tooltip" aria-hidden="true">
                  {sec.num} / {sec.label}
                </span>
                <span className="section-rail__node" aria-hidden="true" />
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
