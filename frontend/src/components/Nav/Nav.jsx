import { useRef } from 'react'
import { Briefcase, CodeXml, Folder, Home, Mail, User } from 'lucide-react'
import { SECTIONS } from '../../data/profile'
import './Nav.css'

const SECTION_ICONS = {
  home: Home,
  about: User,
  skills: CodeXml,
  projects: Folder,
  experience: Briefcase,
  contact: Mail,
}

export default function Nav({ activeIndex = 0, reachedIndex = 0, inCanvas = false, onSelectSection }) {
  const linkRefs = useRef([])

  const handleKeyDown = (event, index) => {
    let nextIndex = null
    if (event.key === 'ArrowDown') {
      nextIndex = (index + 1) % SECTIONS.length
    } else if (event.key === 'ArrowUp') {
      nextIndex = (index - 1 + SECTIONS.length) % SECTIONS.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = SECTIONS.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      linkRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <nav className={`stepper-nav${inCanvas ? ' stepper-nav--in-canvas' : ''}`} aria-label="Sections">
      <div className="stepper-nav__track" aria-hidden="true">
        <span className="stepper-nav__fill" />
      </div>

      <ul className="stepper-nav__list">
        {SECTIONS.map((sec, index) => {
          const Icon = SECTION_ICONS[sec.id] ?? Home
          const isActive = index === activeIndex
          const isReached = index === 0 || index <= reachedIndex
          return (
            <li key={sec.id} className="stepper-nav__item">
              <a
                ref={(el) => {
                  linkRefs.current[index] = el
                }}
                href={`#${sec.id}`}
                className={`stepper-nav__link${isReached ? ' stepper-nav__link--reached' : ''}${
                  isActive ? ' stepper-nav__link--active' : ''
                }`}
                aria-label={`${sec.label}, section ${index + 1} of ${SECTIONS.length}`}
                aria-current={isActive ? 'step' : undefined}
                onKeyDown={(event) => handleKeyDown(event, index)}
                onClick={(event) => {
                  event.preventDefault()
                  onSelectSection?.(sec.id)
                }}
              >
                <span className="stepper-nav__circle" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <span className="stepper-nav__label">
                  {sec.num} {sec.label}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
