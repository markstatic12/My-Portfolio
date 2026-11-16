let sharedCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctx()
    } catch {
      return null
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

/**
 * Original tactical two-tone chime for Match Found (placeholder until voice is added).
 * Returns false if AudioContext is suspended/blocked so the UI can show "Click for sound".
 */
export function playMatchFoundCue({ muted = false, volume = 0.55 } = {}) {
  if (muted || volume <= 0) return true
  const ctx = getAudioContext()
  if (!ctx || ctx.state === 'suspended') return false

  try {
    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(Math.min(0.35, volume * 0.45), now)
    master.connect(ctx.destination)

    const notes = [
      { freq: 523.25, start: 0, dur: 0.14 },
      { freq: 783.99, start: 0.11, dur: 0.24 },
    ]

    for (const n of notes) {
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(n.freq, now + n.start)

      env.gain.setValueAtTime(0.001, now + n.start)
      env.gain.exponentialRampToValueAtTime(1, now + n.start + 0.015)
      env.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur)

      osc.connect(env)
      env.connect(master)
      osc.start(now + n.start)
      osc.stop(now + n.start + n.dur + 0.02)
    }
    return true
  } catch {
    return false
  }
}

/**
 * Subtle 28ms tactical click for buttons and links (respects Mute & volume).
 */
export function playUiClick({ muted = false, volume = 0.55 } = {}) {
  if (muted || volume <= 0) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(920, now)
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.028)

    const peak = Math.min(0.14, volume * 0.2)
    env.gain.setValueAtTime(peak, now)
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.03)

    osc.connect(env)
    env.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.035)
  } catch {
    // Ignore audio errors silently
  }
}

/**
 * Original lock-in confirmation tone when the visitor selects the center card.
 */
export function playLockInCue({ muted = false, volume = 0.55 } = {}) {
  if (muted || volume <= 0) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(Math.min(0.32, volume * 0.45), now)
    master.connect(ctx.destination)

    const tones = [
      { freq: 392.0, start: 0, dur: 0.09 },
      { freq: 587.33, start: 0.07, dur: 0.16 },
    ]
    for (const t of tones) {
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(t.freq, now + t.start)
      env.gain.setValueAtTime(0.001, now + t.start)
      env.gain.exponentialRampToValueAtTime(1, now + t.start + 0.012)
      env.gain.exponentialRampToValueAtTime(0.001, now + t.start + t.dur)
      osc.connect(env)
      env.connect(master)
      osc.start(now + t.start)
      osc.stop(now + t.start + t.dur + 0.02)
    }
  } catch {
    // Ignore audio errors silently
  }
}
