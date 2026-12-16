// Persistent lime "selection frame" overlay that travels across the site as the
// user scrolls. One instance mounted at the app root. It damps its own rect
// toward a target rect (DOM-measured or virtual) each animation frame, and
// writes transform + size inline. The border and 8 handles match the existing
// SelectionFrame visuals so the handoff from the laptop screen mockup into
// the About section reads as one continuous element.
//
// A tiny lime cursor with a "Mark" name tag trails the bottom-right corner
// with a small spring-like lag, as if the visitor were dragging the frame.

import { useEffect, useRef } from 'react'
import { getScriptFrame, travelingFrame, useTravelingFrame } from './travelingFrameStore'
import './TravelingFrame.css'

const DEFAULT_RECT = { x: -9999, y: -9999, w: 0, h: 0, alpha: 0 }
const DAMP_RATE = 14 // ~200ms settle
const CURSOR_DAMP = 7 // a bit softer than the frame

function hasFinePointer() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(pointer: fine)').matches ?? true
}

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function isMobile() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(max-width: 768px)').matches ?? false
}

// frame-rate independent exponential smoothing
function damp(cur, target, lambda, dt) {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt))
}

// Re-exported from TravelingFrame.jsx would break Fast Refresh - callers
// import travelingFrame directly from ./travelingFrameStore.
export default function TravelingFrame() {
  const state = useTravelingFrame()
  const boxRef = useRef(null)
  const cursorRef = useRef(null)
  const curRef = useRef({ ...DEFAULT_RECT })
  const cursorRef2 = useRef({ x: 0, y: 0 })
  const lastTimeRef = useRef(0)
  const rafRef = useRef(0)
  const resolvedRectRef = useRef(null)
  const coveredElRef = useRef(null)
  const reducedRef = useRef(false)
  const mobileRef = useRef(false)

  useEffect(() => {
    reducedRef.current = prefersReducedMotion()
    mobileRef.current = isMobile()
    const mql = window.matchMedia('(max-width: 768px)')
    const onMql = () => { mobileRef.current = mql.matches }
    mql.addEventListener?.('change', onMql)
    return () => mql.removeEventListener?.('change', onMql)
  }, [])

  // Resolve the authoritative "goal" rect each tick from the store state,
  // and update which DOM element is currently "covered" by the frame so
  // that element can hide its own duplicate decoration while covered.
  useEffect(() => {
    const resolve = () => {
      const s = state
      if (s.mode === 'hidden') {
        setCovered(null)
        return { ...DEFAULT_RECT, alpha: 0 }
      }
      if (s.mode === 'script') {
        setCovered(null)
        const f = getScriptFrame()
        return { ...f.rect, alpha: f.alpha, snap: true }
      }
      if (s.mode === 'virtual' && s.virtualRect) {
        setCovered(null)
        const { x, y, w, h } = s.virtualRect
        return { x, y, w, h, alpha: 1 }
      }
      if (s.mode === 'dom' && s.domSelector) {
        const el = document.querySelector(s.domSelector)
        if (!el) {
          setCovered(null)
          return { ...DEFAULT_RECT, alpha: 0 }
        }
        const r = el.getBoundingClientRect()
        if (r.width < 2 || r.height < 2) {
          setCovered(null)
          return { ...DEFAULT_RECT, alpha: 0 }
        }
        setCovered(el)
        return { x: r.left, y: r.top, w: r.width, h: r.height, alpha: 1 }
      }
      setCovered(null)
      return { ...DEFAULT_RECT, alpha: 0 }
    }
    const setCovered = (el) => {
      const prev = coveredElRef.current
      if (prev === el) return
      if (prev) prev.removeAttribute('data-tf-covered')
      if (el) el.setAttribute('data-tf-covered', '')
      coveredElRef.current = el
    }
    resolvedRectRef.current = resolve
    // kick a frame right away so cur -> target
    lastTimeRef.current = 0
    return () => {
      const prev = coveredElRef.current
      if (prev) prev.removeAttribute('data-tf-covered')
      coveredElRef.current = null
    }
  }, [state])

  // Main rAF loop - damps cur toward goal.
  useEffect(() => {
    const tick = (t) => {
      rafRef.current = requestAnimationFrame(tick)
      const dt = lastTimeRef.current ? Math.min((t - lastTimeRef.current) / 1000, 0.05) : 0.016
      lastTimeRef.current = t
      const goal = resolvedRectRef.current ? resolvedRectRef.current() : { ...DEFAULT_RECT, alpha: 0 }
      const cur = curRef.current

      const reduced = reducedRef.current
      const mobile = mobileRef.current
      const rate = reduced ? 30 : mobile ? 20 : DAMP_RATE

      // When the goal is hidden and we've already faded out, snap size to zero
      // to avoid an occasional one-frame visual flash when a new target arrives.
      if (goal.snap) {
        // Scripted: the timeline already eases, so follow it exactly.
        cur.x = goal.x
        cur.y = goal.y
        cur.w = goal.w
        cur.h = goal.h
        cur.alpha = goal.alpha
      } else if (goal.alpha === 0 && cur.alpha < 0.02) {
        cur.x = goal.x
        cur.y = goal.y
        cur.w = goal.w
        cur.h = goal.h
      } else if (
        state.mode === 'dom' &&
        cur.alpha > 0.92 &&
        Math.abs(goal.w - cur.w) < 1 &&
        Math.abs(goal.h - cur.h) < 1 &&
        Math.abs(goal.x - cur.x) < 12 &&
        Math.abs(goal.y - cur.y) < 12
      ) {
        // Already locked onto the same DOM element: follow scroll directly
        // without spring lag.
        cur.x = goal.x
        cur.y = goal.y
        cur.w = goal.w
        cur.h = goal.h
      } else {
        cur.x = damp(cur.x, goal.x, rate, dt)
        cur.y = damp(cur.y, goal.y, rate, dt)
        cur.w = damp(cur.w, goal.w, rate, dt)
        cur.h = damp(cur.h, goal.h, rate, dt)
      }
      if (!goal.snap) cur.alpha = damp(cur.alpha, goal.alpha, rate * 1.3, dt)

      const box = boxRef.current
      if (box) {
        box.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`
        box.style.width = `${Math.max(0, cur.w).toFixed(2)}px`
        box.style.height = `${Math.max(0, cur.h).toFixed(2)}px`
        box.style.opacity = cur.alpha.toFixed(3)
      }


      const cur2 = cursorRef2.current
      const scripted = travelingFrame.isScripted()
      let scale = 1
      if (scripted) {
        // Scripted cursor drives the frame, not the other way round.
        const c = getScriptFrame().cursor
        cur2.x = c.x
        cur2.y = c.y
        scale = c.scale
      } else {
        // cursor lags behind bottom-right corner
        cur2.x = damp(cur2.x, cur.x + cur.w, CURSOR_DAMP, dt)
        cur2.y = damp(cur2.y, cur.y + cur.h, CURSOR_DAMP, dt)
      }
      const cursor = cursorRef.current
      if (cursor) {
        const visible = scripted ? 1 : cur.alpha > 0.5 ? cur.alpha : 0
        const show = state.showCursor && !mobile && !reduced
        cursor.style.opacity = show ? visible.toFixed(3) : '0'
        cursor.style.transform = `translate3d(${cur2.x.toFixed(2)}px, ${cur2.y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [state.showCursor, state.mode])

  // Snap the current rect to the initial target so the very first frame doesn't
  // tween from (-9999, -9999).
  useEffect(() => {
    const prime = () => {
      if (!resolvedRectRef.current) return
      const goal = resolvedRectRef.current()
      if (goal.alpha > 0 && (curRef.current.w === 0 || curRef.current.alpha < 0.01)) {
        curRef.current.x = goal.x
        curRef.current.y = goal.y
        curRef.current.w = goal.w
        curRef.current.h = goal.h
        cursorRef2.current.x = goal.x + goal.w
        cursorRef2.current.y = goal.y + goal.h
      }
    }
    const id = requestAnimationFrame(prime)
    return () => cancelAnimationFrame(id)
  }, [state.mode, state.domSelector, state.virtualRect])

  // Hide entirely when reduced motion is on or on narrow mobile viewports.
  // Each section keeps its own static selection decoration as the fallback,
  // so hiding this overlay cleanly reveals those.
  const reduced = prefersReducedMotion()
  const mobile = isMobile()
  const fine = hasFinePointer()
  if (reduced || mobile) return null

  return (
    <div className="tf" aria-hidden="true">
      <div ref={boxRef} className="tf__box">
        <span className="tf__handle tf__handle--tl" />
        <span className="tf__handle tf__handle--tm" />
        <span className="tf__handle tf__handle--tr" />
        <span className="tf__handle tf__handle--mr" />
        <span className="tf__handle tf__handle--br" />
        <span className="tf__handle tf__handle--bm" />
        <span className="tf__handle tf__handle--bl" />
        <span className="tf__handle tf__handle--ml" />
      </div>
      {fine && (
        <div ref={cursorRef} className="tf__cursor">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M2 2L7.5 16L9.8 9.8L16 7.5L2 2Z"
              fill="var(--accent)"
              stroke="var(--accent-ink)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          <span className="tf__cursor-tag">{state.label}</span>
        </div>
      )}
    </div>
  )
}

