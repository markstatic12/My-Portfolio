import { useEffect, useRef, useState } from 'react'
import { Menu, SlidersHorizontal, X } from 'lucide-react'
import './navbar.css'

const navEntries = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#armory' },
  { label: 'Projects', href: '#matches' },
  { label: 'Goals', href: '#contracts' },
  { label: 'Contact', href: '#contact' },
]

type NavbarProps = {
  settingsOpen?: boolean
  onToggleSettings?: () => void
  settingsTriggerRef?: React.RefObject<HTMLButtonElement | null>
  activeMapNav?: string | null
}

export default function Navbar({
  settingsOpen = false,
  onToggleSettings,
  settingsTriggerRef,
  activeMapNav = null,
}: NavbarProps) {
  const [edgeSection, setEdgeSection] = useState<'Home' | 'Contact' | null>('Home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const homeEl = document.getElementById('home')
    const contactEl = document.getElementById('contact')
    const elements = [homeEl, contactEl].filter((el): el is HTMLElement => el !== null)
    if (elements.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        let next: 'Home' | 'Contact' | null = null
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (entry.target.id === 'contact') next = 'Contact'
            else if (entry.target.id === 'home' && next !== 'Contact') next = 'Home'
          }
        }
        setEdgeSection(next)
      },
      {
        rootMargin: '-25% 0px -35% 0px',
        threshold: [0.1, 0.35],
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

  const activeSection = edgeSection ?? activeMapNav ?? 'Home'

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <div className="navbar__inner">
        <a className="navbar__brand" href="#home" aria-label="Mark Camoro home">
          MC<span>.</span>
        </a>

        <div className="navbar__links" aria-label="Portfolio sections">
          {navEntries.map((item) => (
            <a
              className={`navbar__link${item.label === activeSection ? ' navbar__link--active' : ''}`}
              href={item.href}
              aria-current={item.label === activeSection ? 'page' : undefined}
              key={item.label}
            >
              {item.label}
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
            {navEntries.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`navbar__mobile-link${
                  item.label === activeSection ? ' navbar__mobile-link--active' : ''
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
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
