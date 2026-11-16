import { useEffect, useRef, useState } from 'react'
import { Blocks, LayoutGrid, Server, Workflow } from 'lucide-react'
import { abilitySlots, agentProfile } from '../../data/agentContent'
import './agent-select.css'

const iconMap = {
  LayoutGrid,
  Workflow,
  Blocks,
  Server,
}

const KEY_TO_INDEX = {
  q: 0,
  e: 1,
  c: 2,
  x: 3,
}

export default function AgentSelectIntro({ isOpen, onLockIn, onSkip }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const dialogRef = useRef(null)
  const slotRefs = useRef([])
  const skipBtnRef = useRef(null)

  const activeSlot = abilitySlots[activeIndex] ?? abilitySlots[0]

  useEffect(() => {
    if (!isOpen) return undefined
    skipBtnRef.current?.focus()
    return undefined
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onSkip()
        return
      }

      const dialogEl = dialogRef.current
      if (!dialogEl) return

      // Focus trap for Tab / Shift+Tab
      if (event.key === 'Tab') {
        const focusable = Array.from(
          dialogEl.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
        return
      }

      // Ability key shortcuts only when focus is inside dialog and no modifier keys are held
      if (
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        dialogEl.contains(document.activeElement)
      ) {
        const idx = KEY_TO_INDEX[event.key.toLowerCase()]
        if (idx !== undefined) {
          event.preventDefault()
          setActiveIndex(idx)
          slotRefs.current[idx]?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onSkip])

  if (!isOpen) return null

  const handleSlotKeyDown = (event, index) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      const next = (index + 1) % abilitySlots.length
      setActiveIndex(next)
      slotRefs.current[next]?.focus()
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      const prev = (index - 1 + abilitySlots.length) % abilitySlots.length
      setActiveIndex(prev)
      slotRefs.current[prev]?.focus()
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setActiveIndex(index)
    }
  }

  return (
    <div
      ref={dialogRef}
      className="agent-select"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-select-heading"
    >
      <div className="agent-select__panel">
        <div className="agent-select__header">
          <h2 id="agent-select-heading" className="agent-select__heading">
            {agentProfile.heading}
          </h2>
          <button
            ref={skipBtnRef}
            type="button"
            className="agent-select__skip"
            onClick={onSkip}
          >
            {agentProfile.skipLabel}
          </button>
        </div>

        <div className="agent-select__grid">
          <div className="agent-select__card">
            <div className="agent-select__portrait-wrap">
              <img
                src={agentProfile.portraitUrl}
                alt={`Portrait of ${agentProfile.name}`}
                className="agent-select__portrait"
                width={420}
                height={440}
              />
            </div>
            <div className="agent-select__identity">
              <p className="agent-select__name">{agentProfile.name}</p>
              <p className="agent-select__role">{agentProfile.roleLine}</p>
            </div>
          </div>

          <div className="agent-select__abilities">
            <div className="agent-select__slots focus-dim-group" role="list" aria-label="Core abilities">
              {abilitySlots.map((slot, index) => {
                const Icon = iconMap[slot.icon] ?? LayoutGrid
                const isActive = index === activeIndex
                return (
                  <button
                    key={slot.key}
                    ref={(el) => {
                      slotRefs.current[index] = el
                    }}
                    type="button"
                    className={`agent-select__slot focus-dim-item${isActive ? ' agent-select__slot--active' : ''}`}
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleSlotKeyDown(event, index)}
                  >
                    <div className="agent-select__slot-top">
                      <Icon size={18} className="agent-select__slot-icon" aria-hidden="true" />
                      <span className="agent-select__key" aria-hidden="true">
                        {slot.key}
                      </span>
                    </div>
                    <p className="agent-select__slot-title">{slot.name}</p>
                    <p className="agent-select__slot-domain">{slot.domain}</p>
                  </button>
                )
              })}
            </div>

            <div className="agent-select__detail" aria-live="polite">
              <div className="agent-select__detail-head">
                <p className="agent-select__detail-title">{activeSlot.name}</p>
                <span className="agent-select__detail-domain">{activeSlot.domain}</span>
              </div>
              <p className="agent-select__detail-copy">{activeSlot.description}</p>
            </div>

            <div className="agent-select__footer">
              <button
                type="button"
                className="agent-select__lockin"
                onClick={onLockIn}
              >
                {agentProfile.lockInLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
