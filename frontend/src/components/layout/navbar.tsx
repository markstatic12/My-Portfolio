import { useEffect, useRef, useState } from 'react'
import { Menu, SlidersHorizontal, X } from 'lucide-react'
import './navbar.css'

const navItems = ['Home', 'About', 'Skills', 'Projects', 'Experience', 'Goals', 'Contact']

type NavbarProps = {
  settingsOpen?: boolean
  onToggleSettings?: () => void
  settingsTriggerRef?: React.RefObject<HTMLButtonElement | null>
}

export default function Navbar({
  settingsOpen = false,
  onToggleSettings,
  settingsTriggerRef,
}: NavbarProps) {
  const [activeSection, setActiveSection] = useState('Home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sectionIds = ['home', 'about', 'skills', 'projects', 'experience', 'goals', 'contact']
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible.length > 0) {
          const id = visible[0].target.id
          const matched = navItems.find((item) => item.toLowerCase() === id)
          if (matched) setActiveSection(matched)
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [mobileMenuOpen])

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <div className="navbar__inner">
        <a className="navbar__brand" href="#home" aria-label="Mark Camoro home">
          MC<span>.</span>
        </a>

        <div className="navbar__links" aria-label="Portfolio sections">
          {navItems.map((item) => (
            <a
              className={`navbar__link${item === activeSection ? ' navbar__link--active' : ''}`}
              href={`#${item.toLowerCase()}`}
              aria-current={item === activeSection ? 'page' : undefined}
              key={item}
            >
              {item}
            </a>
          ))}
        </div>

        <div className="navbar__actions">
          <button
            ref={settingsTriggerRef}
            className="navbar__settings"
            type="button"
            onClick={onToggleSettings}
            aria-expanded={settingsOpen}
            aria-controls="portfolio-settings-panel"
            aria-label="Open site settings"
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Settings</span>
          </button>

          <button
            ref={menuBtnRef}
            className="navbar__menu-btn"
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>

          <a className="navbar__cta" href="#contact">
            Let's Talk
          </a>
        </div>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-nav-panel" className="navbar__mobile-drawer" aria-label="Mobile navigation">
          <div className="navbar__mobile-links">
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className={`navbar__mobile-link${
                  item === activeSection ? ' navbar__mobile-link--active' : ''
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </a>
            ))}
          </div>
          <div className="navbar__mobile-controls">
            <button
              type="button"
              className="navbar__mobile-action"
              onClick={() => {
                setMobileMenuOpen(false)
                onToggleSettings?.()
              }}
            >
              Settings
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
