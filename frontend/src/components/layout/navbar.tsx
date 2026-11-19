import { SlidersHorizontal } from 'lucide-react'
import { PORTFOLIO_SECTIONS } from '../../data/sectionsMeta'
import './navbar.css'

type NavbarProps = {
  settingsOpen?: boolean
  onToggleSettings?: () => void
  settingsTriggerRef?: React.RefObject<HTMLButtonElement | null>
  activeSectionId?: string
}

export default function Navbar({
  settingsOpen = false,
  onToggleSettings,
  settingsTriggerRef,
  activeSectionId = 'home',
}: NavbarProps) {
  const activeMeta =
    PORTFOLIO_SECTIONS.find((sec) => sec.id === activeSectionId) ?? PORTFOLIO_SECTIONS[0]

  return (
    <header className="navbar" aria-label="Site header">
      <div className="navbar__inner">
        <a className="navbar__brand" href="#home" aria-label="Mark Camoro home">
          MC<span>.</span>
        </a>

        <p className="navbar__current" aria-live="polite">
          <span className="navbar__current-diamond" aria-hidden="true" />
          <span>{activeMeta.label}</span>
        </p>

        <div className="navbar__actions">
          <span className="navbar__counter" aria-hidden="true">
            <strong>{activeMeta.num}</strong> / 0{PORTFOLIO_SECTIONS.length}
          </span>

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
        </div>
      </div>
    </header>
  )
}
