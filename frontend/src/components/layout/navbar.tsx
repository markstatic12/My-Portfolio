import { useEffect, useRef, useState } from 'react'
import { Menu, SlidersHorizontal, X } from 'lucide-react'
import BorderGlow from '../ui/BorderGlow'
import './navbar.css'

const navItems = ['Home', 'About', 'Skills', 'Projects', 'Experience', 'Goals', 'Contact']
const THEME_STORAGE_KEY = 'portfolio-theme'

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark'
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Ignore storage errors
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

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
  const [theme, setTheme] = useState(getInitialTheme)
  const [activeSection, setActiveSection] = useState('Home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    const sectionIds = ['home', 'about', 'skills', 'projects']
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

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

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
            <button
              className="navbar__theme"
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'light'}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              Theme
            </button>
          </BorderGlow>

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
              onClick={toggleTheme}
              aria-pressed={theme === 'light'}
            >
              Theme: {theme === 'dark' ? 'Dark' : 'Light'}
            </button>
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
