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

function MysteryAgentCard({ positionClass }) {
  return (
    <div className={`match-flow__mystery-card ${positionClass}`} aria-hidden="true">
      <div className="match-flow__mystery-icon">
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="17" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M10 41c0-7.732 6.268-14 14-14s14 6.268 14 14"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
        <span className="match-flow__mystery-q">?</span>
      </div>
    </div>
  )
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
  const [splashExiting, setSplashExiting] = useState(false)
  const [exiting, setExiting] = useState(false)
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
      return () => {
        window.clearTimeout(t1)
      }
    }

    const timers = [
      window.setTimeout(() => {
        setSplashExiting(true)
      }, 1300),
      window.setTimeout(() => {
        phaseRef.current = 'agent-select'
        setSplashExiting(false)
        setPhase('agent-select')
        setSoundBlocked(false)
        setLitCount(1)
      }, 1640),
      window.setTimeout(() => {
        setLitCount(2)
        setActiveIndex(1)
      }, 1980),
      window.setTimeout(() => {
        setLitCount(3)
        setActiveIndex(2)
      }, 2320),
      window.setTimeout(() => {
        setLitCount(4)
        setActiveIndex(3)
      }, 2660),
    ]

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [prefersReduced, tryPlayVoice])

  const handleSelectEnter = useCallback(() => {
    if (exiting) return
    if (prefersReduced) {
      onComplete(false)
      return
    }
    phaseRef.current = 'lock-in'
    setPhase('lock-in')
    setExiting(true)
    onComplete(true)
  }, [exiting, onComplete, prefersReduced])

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
      aria-label="Profile found and profile select sequence"
      onClick={handleBackdropClick}
    >
      <div className="match-flow__bg" aria-hidden="true" />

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
          ? 'Profile found.'
          : phase === 'agent-select'
            ? 'Profile select in progress. Select Mark Anton Camoro card to open portfolio.'
            : 'Profile locked in.'}
      </div>

      {phase === 'match-found' ? (
        <div
          className={`match-flow__match-found${
            splashExiting ? ' match-flow__match-found--exiting' : ''
          }`}
        >
          <p className="match-flow__match-tag">Incoming profile</p>
          <h2 className="match-flow__match-title">Profile Found</h2>
          <p className="match-flow__match-sub">
            Entering profile select. Click anywhere or press Escape to skip.
          </p>
        </div>
      ) : (
        <div className="match-flow__stage">
          <div className="match-flow__stage-head">
            <p className="match-flow__agent-label">{agentProfile.heading}</p>
            <p className="match-flow__agent-status">
              {phase === 'lock-in' ? 'Locked in' : 'Select profile card to enter dashboard'}
            </p>
          </div>

          <div className="match-flow__lineup">
            <MysteryAgentCard positionClass="match-flow__mystery-card--outer match-flow__mystery-card--left-outer" />
            <MysteryAgentCard positionClass="match-flow__mystery-card--inner match-flow__mystery-card--left-inner" />

            <div className="match-flow__center-wrap">
              <button
                type="button"
                className={`match-flow__center-card${
                  phase === 'lock-in' ? ' match-flow__center-card--locked' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  handleSelectEnter()
                }}
                aria-label={`Select ${agentProfile.name} and enter dashboard`}
              >
                <img
                  src={agentProfile.portraitUrl}
                  alt={`Portrait of ${agentProfile.name}`}
                  className="match-flow__portrait"
                  width={248}
                  height={215}
                />
                <div className="match-flow__center-meta">
                  <p className="match-flow__ready-pill">Ready</p>
                  <p className="match-flow__name">{agentProfile.name}</p>
                  <span className="match-flow__cta-line">
                    {phase === 'lock-in' ? 'Locked in' : 'Open Portfolio'}
                  </span>
                </div>
              </button>
            </div>

            <MysteryAgentCard positionClass="match-flow__mystery-card--inner match-flow__mystery-card--right-inner" />
            <MysteryAgentCard positionClass="match-flow__mystery-card--outer match-flow__mystery-card--right-outer" />
          </div>

          <div className="match-flow__skills-strip" role="list" aria-label="Agent abilities">
            {abilitySlots.map((slot, index) => {
              const Icon = iconMap[slot.icon] ?? LayoutGrid
              const isLit = index < litCount
              const isActive = index === activeIndex
              return (
                <button
                  key={slot.key}
                  type="button"
                  className={`match-flow__skill-col${isLit ? ' match-flow__skill-col--lit' : ''}${
                    isActive ? ' match-flow__skill-col--active' : ''
                  }`}
                  onClick={(e) => {
                    e.stopPropagation()
                    setActiveIndex(index)
                  }}
                >
                  <span className="match-flow__skill-key" aria-hidden="true">
                    {slot.key}
                  </span>
                  <span className="match-flow__skill-diamond" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <p className="match-flow__skill-name">{slot.name}</p>
                  <p className="match-flow__skill-desc">{slot.description}</p>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
