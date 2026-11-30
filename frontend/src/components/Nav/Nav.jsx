import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { SECTIONS } from '../../data/profile'
import { useSectionNav } from '../../data/SectionContext'
import './Nav.css'

export default function Nav() {
  const { activeSection, navigateTo } = useSectionNav()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const linkRefs = useRef([])
  const menuBtnRef = useRef(null)

  const activeIndex = Math.max(
    0,
    SECTIONS.findIndex((sec) => sec.id === activeSection)
  )

  useEffect(() => {
    if (!drawerOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setDrawerOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  const handleListKeyDown = (event, index) => {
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
    <>
      <button
        ref={menuBtnRef}
        type="button"
        className="vertical-nav__menu-btn"
        aria-expanded={drawerOpen}
        aria-controls="vertical-nav-drawer"
        onClick={() => setDrawerOpen((prev) => !prev)}
      >
        {drawerOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
        <span>{drawerOpen ? 'Close' : 'Menu'}</span>
      </button>

      {drawerOpen && (
        <div
          className="vertical-nav__backdrop"
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <nav
        id="vertical-nav-drawer"
        className={`vertical-nav${drawerOpen ? ' vertical-nav--open' : ''}`}
        aria-label="Sections"
        style={{ '--active-index': activeIndex }}
      >
        <div className="vertical-nav__track">
          <span className="vertical-nav__pill" aria-hidden="true" />
          <ul className="vertical-nav__list">
            {SECTIONS.map((sec, index) => {
              const isActive = sec.id === activeSection
              return (
                <li key={sec.id} className="vertical-nav__item">
                  <a
                    ref={(el) => {
                      linkRefs.current[index] = el
                    }}
                    href={`#${sec.id}`}
                    className={`vertical-nav__link${isActive ? ' vertical-nav__link--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={`${sec.num} ${sec.label}`}
                    onKeyDown={(event) => handleListKeyDown(event, index)}
                    onClick={(event) => {
                      event.preventDefault()
                      setDrawerOpen(false)
                      navigateTo(sec.id)
                    }}
                  >
                    <span className="vertical-nav__num">{sec.num}</span>
                    <span className="vertical-nav__label">{sec.label}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>
    </>
  )
}
