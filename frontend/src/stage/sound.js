// The sound of the keys, made on the spot: a short click over a low knock.
// Off until the visitor turns it on.
let ctx = null
let noise = null
let on = false

export function setSound(want) {
  on = want
  if (!on || ctx) return ctx?.resume()
  ctx = new AudioContext()
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return undefined
}

const rush = (type, hz, to, q, gain, length) => {
  const t = ctx.currentTime
  const s = ctx.createBufferSource()
  s.buffer = noise
  const f = ctx.createBiquadFilter()
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(hz, t)
  f.frequency.exponentialRampToValueAtTime(to, t + length)
  const g = ctx.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + length)
  s.connect(f).connect(g).connect(ctx.destination)
  s.start(t, Math.random() * 0.5, length)
}

export function click(force = 1) {
  if (!on) return
  rush('bandpass', 2600 + Math.random() * 900, 1400, 1.4, 0.3 * force, 0.045)
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.setValueAtTime(190 + Math.random() * 30, t)
  o.frequency.exponentialRampToValueAtTime(70, t + 0.08)
  g.gain.setValueAtTime(0.34 * force, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + 0.12)
}

export function lock() {
  if (!on) return
  rush('lowpass', 240, 900, 0.8, 0.16, 0.5)
  for (let i = 0; i < 7; i++) window.setTimeout(() => click(0.35), i * 38)
}
