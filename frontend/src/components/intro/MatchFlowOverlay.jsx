import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { playLockInCue, playMatchFoundCue } from '../../lib/audio'
import AgentSelectScene from './AgentSelectScene'
import MatchFoundScene from './MatchFoundScene'
import TacticalMapBackdrop from './TacticalMapBackdrop'
import './match-flow.css'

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
  const [fadingOut, setFadingOut] = useState(false)
  const [soundBlocked, setSoundBlocked] = useState(false)

  const audioRef = useRef(null)
  const skipBtnRef = useRef(null)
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

  useEffect(() => {
    if (!isOpen) return undefined
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [isOpen])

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
    skipBtnRef.current?.focus({ preventScroll: true })
    tryPlayVoice()

    if (prefersReduced) {
      const t1 = window.setTimeout(() => {
        phaseRef.current = 'agent-select'
        setPhase('agent-select')
      }, 500)
      return () => window.clearTimeout(t1)
    }

    const timers = [
      window.setTimeout(() => {
        setSplashExiting(true)
      }, 1700),
      window.setTimeout(() => {
        phaseRef.current = 'agent-select'
        setSplashExiting(false)
        setPhase('agent-select')
        setSoundBlocked(false)
      }, 2050),
    ]

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [prefersReduced, tryPlayVoice])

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
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onSkip, soundBlocked, tryPlayVoice])

  const handleLockIn = useCallback(() => {
    playLockInCue({ muted, volume })
    if (prefersReduced) {
      onComplete(false)
      return
    }
    setFadingOut(true)
    window.setTimeout(() => {
      onComplete(true)
    }, 320)
  }, [muted, onComplete, prefersReduced, volume])

  if (!isOpen) return null

  return (
    <div
      className={`match-flow${fadingOut ? ' match-flow--fading' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Match found and profile select"
    >
      <TacticalMapBackdrop
        dimmed={phase === 'agent-select'}
        reducedMotion={prefersReduced}
      />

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
              onClick={tryPlayVoice}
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
        {phase === 'match-found' ? 'Match found, CIT-U' : 'Open profile to enter.'}
      </div>

      {phase === 'match-found' ? (
        <MatchFoundScene exiting={splashExiting} />
      ) : (
        <AgentSelectScene onLockIn={handleLockIn} reducedMotion={prefersReduced} />
      )}
    </div>
  )
}
