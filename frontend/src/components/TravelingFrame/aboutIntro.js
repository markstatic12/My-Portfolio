// Scripted About intro for the traveling frame, modelled on the Cover opening:
// the "Mark" cursor glides to the portrait's top-left corner, presses, and
// drags a marquee to the bottom-right while the photo is revealed inside it.
// It then moves onto "a clear job", clicks, and the frame selects the phrase.
//
// Rects are re-measured every frame, so the sequence stays attached to the
// elements if the canvas scrolls or resizes mid-way. Plays once per page load.

import { travelingFrame } from './travelingFrameStore'

const ease = (t) => 1 - Math.pow(1 - t, 3) // close to cubic-bezier(0.2, 0.8, 0.2, 1)
const lerp = (a, b, t) => a + (b - a) * t
const clamp01 = (t) => Math.min(1, Math.max(0, t))

// Segment timings in ms (glide, press, drag, hold, move, click).
const T = { glide: 600, press: 200, drag: 900, hold: 350, move: 500, click: 240 }

let played = false

export function aboutIntroPlayed() {
  return played
}

export function resetAboutIntro() {
  played = false
}

function pulse(t) {
  // 1 -> 0.82 -> 1, like the Cover press
  return 1 - 0.18 * Math.sin(Math.PI * clamp01(t))
}

/**
 * @param {object} p
 * @param {Element} p.portrait element to marquee
 * @param {Element} p.phrase   element to click and select afterwards
 * @param {string}  p.phraseSelector selector the frame should hold afterwards
 * @param {(progress:number) => void} p.onDrag photo reveal progress 0..1
 * @param {() => boolean} p.isVisible return false to abort (section left view)
 * @param {() => void} [p.onDone] called once when the sequence ends or aborts
 * @returns {() => void} cancel
 */
export function playAboutIntro({ portrait, phrase, phraseSelector, onDrag, isVisible, onDone }) {
  played = true
  let raf = 0
  let start = 0
  let done = false

  const finish = (selector) => {
    if (done) return
    done = true
    cancelAnimationFrame(raf)
    onDrag(1)
    travelingFrame.endScript(selector, {
      reason: selector ?? 'about-intro-abort',
      label: 'Mark',
      showCursor: true,
      showGuides: true,
    })
    onDone?.()
  }

  travelingFrame.beginScript({ label: 'Mark', reason: 'about-intro' })

  const tick = (now) => {
    if (!start) start = now
    if (!isVisible()) {
      finish(null)
      return
    }
    const p = portrait.getBoundingClientRect()
    const q = phrase.getBoundingClientRect()
    const originX = p.right
    const originY = p.bottom
    let t = now - start

    let cursor
    let rect = { x: p.left, y: p.top, w: 0, h: 0 }
    let alpha = 0
    let reveal = 0

    if (t < T.glide) {
      // 1. Glide on a slight curve from the bottom-right to the top-left.
      const k = ease(t / T.glide)
      const cx = (originX + p.left) / 2 - 32
      const cy = (originY + p.top) / 2 + 28
      const x = lerp(lerp(originX, cx, k), lerp(cx, p.left, k), k)
      const y = lerp(lerp(originY, cy, k), lerp(cy, p.top, k), k)
      cursor = { x, y, scale: 1 }
    } else if ((t -= T.glide) < T.press) {
      // 2. Press.
      cursor = { x: p.left, y: p.top, scale: pulse(t / T.press) }
    } else if ((t -= T.press) < T.drag) {
      // 3. Drag the marquee open; the photo reveals inside it.
      reveal = ease(t / T.drag)
      rect = { x: p.left, y: p.top, w: p.width * reveal, h: p.height * reveal }
      alpha = 1
      cursor = { x: p.left + p.width * reveal, y: p.top + p.height * reveal, scale: 1 }
    } else if ((t -= T.drag) < T.hold) {
      // 4. Hold on the selected photo.
      reveal = 1
      rect = { x: p.left, y: p.top, w: p.width, h: p.height }
      alpha = 1
      cursor = { x: p.right, y: p.bottom, scale: 1 }
    } else if ((t -= T.hold) < T.move) {
      // 5. Move onto the phrase.
      reveal = 1
      const k = ease(t / T.move)
      const tx = q.left + q.width * 0.55
      const ty = q.top + q.height * 0.6
      rect = { x: p.left, y: p.top, w: p.width, h: p.height }
      alpha = 1
      cursor = { x: lerp(p.right, tx, k), y: lerp(p.bottom, ty, k), scale: 1 }
    } else if ((t -= T.move) < T.click) {
      // 6. Click.
      reveal = 1
      rect = { x: p.left, y: p.top, w: p.width, h: p.height }
      alpha = 1
      cursor = { x: q.left + q.width * 0.55, y: q.top + q.height * 0.6, scale: pulse(t / T.click) }
    } else {
      // The frame travels from the photo to the clicked phrase.
      finish(phraseSelector)
      return
    }

    onDrag(reveal)
    travelingFrame.updateScript({ rect, alpha, cursor })
    raf = requestAnimationFrame(tick)
  }

  // Seed the first frame before the overlay reads it.
  travelingFrame.updateScript({
    rect: { x: 0, y: 0, w: 0, h: 0 },
    alpha: 0,
    cursor: {
      x: portrait.getBoundingClientRect().right,
      y: portrait.getBoundingClientRect().bottom,
      scale: 1,
    },
  })
  raf = requestAnimationFrame(tick)

  return () => finish(null)
}
