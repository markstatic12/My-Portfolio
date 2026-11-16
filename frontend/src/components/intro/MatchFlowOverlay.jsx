import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Blocks, LayoutGrid, Server, Volume2, VolumeX, Workflow } from 'lucide-react'
import { abilitySlots, agentProfile } from '../../data/agentContent'
import { playMatchFoundCue } from '../../lib/audio'
import './match-flow.css'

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

export default function MatchFlowOverlay({
  isOpen,
  onComplete,
  onSkip,
  muted,
  volume,
  onToggleMute,
  motionSetting = 'system',
}) {
  const [phase, setPhase] = useState('match-found')
  const [litCount, setLitCount] = useState(1)
  const [activeIndex, setActiveIndex] = useState(0)
  const [soundBlocked, setSoundBlocked] = useState(false)

  const audioRef = useRef(null)
  const skipBtnRef = useRef(null)
  const dialogRef = useRef(null)
  const phaseRef = useRef('match-found')

  const prefersReduced =
    typeof window !== 'undefined' &&
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      motionSetting === 'reduced' ||
      motionSetting === 'off')

  useLayoutEffect(() => {
    const bootEl = document.getElementById('match-boot-frame')
    if (bootEl) bootEl.remove()
  }, [])

  const tryPlayVoice = useCallback(() => {
    if (muted || phaseRef.current !== 'match-found') return
    const playedSynth = playMatchFoundCue({ muted, volume })
    const audio = audioRef.current
    if (audio) {
      audio.volume = volume
      const promise = audio.play()
      if (promise && typeof promise.then === 'function') {
        promise
          .then(() => {
            setSoundBlocked(false)
          })
          .catch(() => {
            if (phaseRef.current === 'match-found' && !playedSynth) {
              setSoundBlocked(true)
            }
          })
      }
    }
    if (!playedSynth && phaseRef.current === 'match-found') {
      window.setTimeout(() => {
        if (phaseRef.current === 'match-found') setSoundBlocked(true)
      }, 0)
    } else if (playedSynth) {
      window.setTimeout(() => setSoundBlocked(false), 0)
    }
  }, [muted, volume])

  useEffect(() => {
    phaseRef.current = 'match-found'
    skipBtnRef.current?.focus()

    tryPlayVoice()

    if (prefersReduced) {
      const t1 = window.setTimeout(() => {
        phaseRef.current = 'agent-select'
        setPhase('agent-select')
        setLitCount(abilitySlots.length)
      }, 450)
      const t2 = window.setTimeout(() => {
        onComplete(false)
      }, 1500)
      return () => {
        window.clearTimeout(t1)
        window.clearTimeout(t2)
      }
    }

    const timers = [
      window.setTimeout(() => {
        phaseRef.current = 'agent-select'
        setPhase('agent-select')
        setSoundBlocked(false)
        setLitCount(1)
      }, 1500),
      window.setTimeout(() => {
        setLitCount(2)
        setActiveIndex(1)
      }, 2300),
      window.setTimeout(() => {
        setLitCount(3)
        setActiveIndex(2)
      }, 3100),
      window.setTimeout(() => {
        setLitCount(4)
        setActiveIndex(3)
      }, 3900),
      window.setTimeout(() => {
        phaseRef.current = 'lock-in'
        setPhase('lock-in')
      }, 5000),
      window.setTimeout(() => {
        onComplete(true)
      }, 6000),
    ]

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [onComplete, prefersReduced, tryPlayVoice])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleGestureForAudio = () => {
      if (soundBlocked && phaseRef.current === 'match-found') {
        tryPlayVoice()
      }
    }

    const handleKeyDown = (event) => {
      handleGestureForAudio()
      if (event.key === 'Escape') {
        event.preventDefault()
        onSkip()
        return
      }
      if (!event.ctrlKey && !event.altKey && !event.metaKey) {
        const idx = KEY_TO_INDEX[event.key.toLowerCase()]
        if (idx !== undefined) {
          setActiveIndex(idx)
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onSkip, soundBlocked, tryPlayVoice])

  if (!isOpen) return null

  const activeSlot = abilitySlots[activeIndex] ?? abilitySlots[0]

  const handleBackdropClick = (event) => {
    if (soundBlocked && phaseRef.current === 'match-found') {
      tryPlayVoice()
    }
    const interactive = event.target.closest('button, a, input')
    if (!interactive) {
      onSkip()
    }
  }

  return (
    <div
      ref={dialogRef}
      className="match-flow"
      role="dialog"
      aria-modal="true"
      aria-label="Match found and agent select sequence"
      onClick={handleBackdropClick}
    >
      <audio ref={audioRef} preload="auto" muted={muted}>
        <source src="/audio/match-found.ogg" type="audio/ogg" />
        <source src="/audio/match-found.mp3" type="audio/mpeg" />
      </audio>

      <div className="match-flow__controls">
        <div className="match-flow__controls-group">
          <button
            type="button"
            className="match-flow__btn"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute intro audio' : 'Mute intro audio'}
          >
            {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            <span>{muted ? 'Muted' : 'Audio'}</span>
          </button>

          {soundBlocked && phase === 'match-found' && !muted && (
            <button
              type="button"
              className="match-flow__btn match-flow__btn--sound"
              onClick={(e) => {
                e.stopPropagation()
                tryPlayVoice()
              }}
            >
              Click for sound
            </button>
          )}
        </div>

        <button
          ref={skipBtnRef}
          type="button"
          className="match-flow__btn"
          onClick={onSkip}
        >
          Skip
        </button>
      </div>

      <div className="sr-only" aria-live="polite" style={{ position: 'absolute', left: '-9999px' }}>
        {phase === 'match-found'
          ? 'Match found.'
          : phase === 'agent-select'
            ? 'Agent select in progress.'
            : 'Agent locked in.'}
      </div>

      {phase === 'match-found' ? (
        <div className="match-flow__match-found">
          <p className="match-flow__match-tag">Incoming match</p>
          <h2 className="match-flow__match-title">Match Found</h2>
          <p className="match-flow__match-sub">
            Entering agent select. Click anywhere or press Escape to skip.
          </p>
        </div>
      ) : (
        <div className="match-flow__agent">
          <div className="match-flow__agent-top">
            <p className="match-flow__agent-label">{agentProfile.heading}</p>
            <p className="match-flow__agent-status">
              {phase === 'lock-in' ? 'Locked in' : 'Auto lock-in active'}
            </p>
          </div>

          <div className="match-flow__agent-grid">
            <div className="match-flow__card">
              <img
                src={agentProfile.portraitUrl}
                alt={`Portrait of ${agentProfile.name}`}
                className="match-flow__portrait"
                width={360}
                height={360}
              />
              <div className="match-flow__identity">
                <p className="match-flow__name">{agentProfile.name}</p>
                <p className="match-flow__role">{agentProfile.roleLine}</p>
              </div>
            </div>

            <div className="match-flow__right">
              <div className="match-flow__slots" role="list" aria-label="Core abilities">
                {abilitySlots.map((slot, index) => {
                  const Icon = iconMap[slot.icon] ?? LayoutGrid
                  const isLit = index < litCount
                  const isActive = index === activeIndex
                  return (
                    <button
                      key={slot.key}
                      type="button"
                      className={`match-flow__slot${isLit ? ' match-flow__slot--lit' : ''}${
                        isActive ? ' match-flow__slot--active' : ''
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveIndex(index)
                      }}
                    >
                      <div className="match-flow__slot-head">
                        <Icon size={17} className="match-flow__slot-icon" aria-hidden="true" />
                        <span className="match-flow__key" aria-hidden="true">
                          {slot.key}
                        </span>
                      </div>
                      <p className="match-flow__slot-title">{slot.name}</p>
                    </button>
                  )
                })}
              </div>

              <div className="match-flow__detail">
                <p className="match-flow__detail-title">
                  {activeSlot.name} — {activeSlot.domain}
                </p>
                <p className="match-flow__detail-copy">{activeSlot.description}</p>
              </div>

              <div
                className={`match-flow__lock-bar${
                  phase === 'lock-in' ? ' match-flow__lock-bar--locked' : ''
                }`}
              >
                <span>{phase === 'lock-in' ? 'Locked in' : 'Locking in'}</span>
                <span>{agentProfile.handle}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
