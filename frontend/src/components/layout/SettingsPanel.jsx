import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import './settings-panel.css'

const MOTION_OPTIONS = [
  { id: 'system', label: 'System' },
  { id: 'reduced', label: 'Reduced' },
  { id: 'off', label: 'Off' },
]

export default function SettingsPanel({
  isOpen,
  onClose,
  triggerRef,
  settings,
  onUpdate,
  onReset,
  onReplayIntro,
}) {
  const panelRef = useRef(null)
  const closeBtnRef = useRef(null)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (!isOpen) return undefined
    closeBtnRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        triggerRef?.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, triggerRef])

  if (!isOpen) return null

  const updateField = (patch, message) => {
    onUpdate(patch)
    setAnnouncement(message)
  }

  const handleClose = () => {
    onClose()
    triggerRef?.current?.focus()
  }

  return (
    <div
      className="settings-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose()
      }}
    >
      <div
        ref={panelRef}
        id="portfolio-settings-panel"
        className="settings-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-panel-title"
      >
        <div className="settings-panel__header">
          <h2 id="settings-panel-title" className="settings-panel__title">
            Client Settings
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="settings-panel__close"
            onClick={handleClose}
            aria-label="Close site settings"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="settings-panel__group">
          <p className="settings-panel__group-label">Crosshair cursor</p>
          <div className="settings-panel__preview" aria-hidden="true">
            {settings.crosshairEnabled ? (
              <div className="settings-panel__preview-reticle">
                <span className="crosshair-cursor__dot" />
                <span className="crosshair-cursor__arm crosshair-cursor__arm--top" />
                <span className="crosshair-cursor__arm crosshair-cursor__arm--right" />
                <span className="crosshair-cursor__arm crosshair-cursor__arm--bottom" />
                <span className="crosshair-cursor__arm crosshair-cursor__arm--left" />
              </div>
            ) : (
              <span className="settings-panel__preview-off">Crosshair off</span>
            )}
          </div>
          <div className="settings-panel__choices" role="group" aria-label="Crosshair cursor toggle">
            <button
              type="button"
              className="settings-panel__choice"
              aria-pressed={settings.crosshairEnabled}
              onClick={() => updateField({ crosshairEnabled: true }, 'Crosshair enabled.')}
            >
              On
            </button>
            <button
              type="button"
              className="settings-panel__choice"
              aria-pressed={!settings.crosshairEnabled}
              onClick={() => updateField({ crosshairEnabled: false }, 'Crosshair disabled.')}
            >
              Off
            </button>
          </div>

          <div className="settings-panel__slider-row">
            <div className="settings-panel__slider-head">
              <label htmlFor="crosshair-thickness">Thickness</label>
              <span>{settings.crosshairThickness}px</span>
            </div>
            <input
              id="crosshair-thickness"
              className="settings-panel__range"
              type="range"
              min={1}
              max={4}
              step={0.5}
              value={settings.crosshairThickness}
              disabled={!settings.crosshairEnabled}
              onChange={(event) =>
                updateField(
                  { crosshairThickness: Number(event.target.value) },
                  `Crosshair thickness ${event.target.value} pixels.`
                )
              }
            />
          </div>

          <div className="settings-panel__slider-row">
            <div className="settings-panel__slider-head">
              <label htmlFor="crosshair-gap">Center gap</label>
              <span>{settings.crosshairGap}px</span>
            </div>
            <input
              id="crosshair-gap"
              className="settings-panel__range"
              type="range"
              min={2}
              max={14}
              step={1}
              value={settings.crosshairGap}
              disabled={!settings.crosshairEnabled}
              onChange={(event) =>
                updateField(
                  { crosshairGap: Number(event.target.value) },
                  `Crosshair gap ${event.target.value} pixels.`
                )
              }
            />
          </div>
        </div>

        <div className="settings-panel__group">
          <p className="settings-panel__group-label">Motion level</p>
          <div className="settings-panel__choices" role="group" aria-label="Motion level">
            {MOTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="settings-panel__choice"
                aria-pressed={settings.motion === opt.id}
                onClick={() => updateField({ motion: opt.id }, `Motion set to ${opt.label}.`)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-panel__group">
          <p className="settings-panel__group-label">Scroll experience</p>
          <div className="settings-panel__choices" role="group" aria-label="Scroll experience">
            <button
              type="button"
              className="settings-panel__choice"
              aria-pressed={settings.scrollExperience === 'round'}
              onClick={() =>
                updateField({ scrollExperience: 'round' }, 'Scroll experience on.')
              }
            >
              On
            </button>
            <button
              type="button"
              className="settings-panel__choice"
              aria-pressed={settings.scrollExperience === 'standard'}
              onClick={() =>
                updateField({ scrollExperience: 'standard' }, 'Standard view enabled.')
              }
            >
              Standard view
            </button>
          </div>
        </div>

        <div className="settings-panel__group">
          <p className="settings-panel__group-label">Audio</p>
          <div className="settings-panel__choices" role="group" aria-label="Intro audio mute">
            <button
              type="button"
              className="settings-panel__choice"
              aria-pressed={!settings.muted}
              onClick={() => updateField({ muted: false }, 'Intro audio unmuted.')}
            >
              Unmuted
            </button>
            <button
              type="button"
              className="settings-panel__choice"
              aria-pressed={settings.muted}
              onClick={() => updateField({ muted: true }, 'Intro audio muted.')}
            >
              Muted
            </button>
          </div>

          <div className="settings-panel__slider-row">
            <div className="settings-panel__slider-head">
              <label htmlFor="intro-volume">Voice volume</label>
              <span>{Math.round(settings.volume * 100)}%</span>
            </div>
            <input
              id="intro-volume"
              className="settings-panel__range"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              disabled={settings.muted}
              onChange={(event) =>
                updateField(
                  { volume: Number(event.target.value) },
                  `Volume ${Math.round(Number(event.target.value) * 100)} percent.`
                )
              }
            />
          </div>
        </div>

        <div className="settings-panel__group">
          <p className="settings-panel__group-label">Match intro</p>
          <button
            type="button"
            className="settings-panel__choice"
            onClick={() => {
              onClose()
              onReplayIntro?.()
            }}
          >
            Replay intro
          </button>
        </div>

        <div className="settings-panel__footer">
          <p className="settings-panel__status" aria-live="polite">
            {announcement || 'Saved automatically.'}
          </p>
          <button
            type="button"
            className="settings-panel__reset"
            onClick={() => {
              onReset()
              setAnnouncement('Settings reset to defaults.')
            }}
          >
            Reset to defaults
          </button>
        </div>
      </div>
    </div>
  )
}
