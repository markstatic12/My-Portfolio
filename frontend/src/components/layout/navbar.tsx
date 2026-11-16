import { useEffect, useState } from 'react'
import BorderGlow from '../ui/BorderGlow'
import './navbar.css'

const navItems = ['Home', 'About', 'Skills', 'Projects', 'Experience', 'Goals', 'Contact']
const THEME_STORAGE_KEY = 'portfolio-theme'

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function Navbar() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [activeSection, setActiveSection] = useState('Home')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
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
