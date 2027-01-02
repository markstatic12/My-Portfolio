import Lenis from 'lenis'

// One clock for everything that moves. The page scrolls normally; `frame.y`
// follows the real scroll position a little behind, and both the WebGL stage
// and the DOM pieces read it, so they always move together.
export const frame = {
  y: 0,
  t: 0,
  dt: 0,
  w: 1,
  h: 1,
  px: 0,
  py: 0,
  paused: false,
}

const jobs = new Set()
let raf = 0
let wheel = null
let last = 0

export const clamp01 = (x) => Math.min(1, Math.max(0, x))
export const span = (x, a, b) => clamp01((x - a) / (b - a))
export const mix = (a, b, k) => a + (b - a) * k
export const smooth = (x) => x * x * (3 - 2 * x)
export const easeOut = (x) => 1 - (1 - x) ** 3
export const easeIn = (x) => x * x * x
export const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)

const pointer = { x: 0, y: 0 }
const onPointer = (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1
}
const onResize = () => {
  frame.w = document.documentElement.clientWidth
  frame.h = window.innerHeight
}

function tick(now) {
  raf = requestAnimationFrame(tick)
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  wheel?.raf(now)
  const target = window.scrollY
  // A long jump starts close to its end instead of racing past everything.
  const far = frame.h * 1.6
  if (Math.abs(target - frame.y) > far) frame.y = target - Math.sign(target - frame.y) * far
  frame.y += (target - frame.y) * (1 - Math.exp(-dt * (wheel ? 11 : 8.5)))
  if (Math.abs(target - frame.y) < 0.2) frame.y = target
  const ease01 = 1 - Math.exp(-dt * 3.2)
  frame.px += (pointer.x - frame.px) * ease01
  frame.py += (pointer.y - frame.py) * ease01
  frame.dt = frame.paused ? 0 : dt
  frame.t += frame.dt
  jobs.forEach((job) => job(frame))
}

export function onFrame(job) {
  if (!jobs.size) {
    onResize()
    frame.y = window.scrollY
    last = performance.now()
    window.addEventListener('resize', onResize)
    if (window.matchMedia('(hover: hover)').matches)
      window.addEventListener('pointermove', onPointer, { passive: true })
    raf = requestAnimationFrame(tick)
  }
  jobs.add(job)
  return () => {
    jobs.delete(job)
    if (!jobs.size) {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
    }
  }
}

// Turns the steps of a mouse wheel into one glide. The page still scrolls by
// itself: scrollbar, keys, touch and links all work as usual.
export function startGlide() {
  wheel = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, autoRaf: false })
  return () => {
    wheel?.destroy()
    wheel = null
  }
}

// Top of an element in the page, whatever transforms it carries.
export function pageTop(el) {
  let y = 0
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop
  return y
}

// Brings a place on the page under the camera at once, for keyboard focus.
export const jump = (y) => {
  if (wheel) wheel.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo({ top: y, behavior: 'instant' })
}

// A block that leaves takes the focus off its buttons, so Enter cannot press
// one that is out of sight. Tab still carries on from the same place.
export const letGo = (el) => {
  if (el?.contains(document.activeElement)) document.activeElement.blur()
}

// The same, as one glide: for links to somewhere near.
export const glideTo = (y) => {
  if (wheel) wheel.scrollTo(y, { duration: 1.1 })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}

// Where a link to a section stops. `data-land` says how many screens into it
// everything has arrived.
export function landing(el) {
  const room = Math.max(0, el.offsetHeight - window.innerHeight)
  const into = (window.innerWidth < 800 && el.dataset.landNarrow) || el.dataset.land || 0
  return pageTop(el) + Math.min(Number(into) * window.innerHeight, room)
}

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
