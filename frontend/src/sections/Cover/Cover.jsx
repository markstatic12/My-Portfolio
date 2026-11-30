import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import IdentityGlyph from '../../components/IdentityGlyph/IdentityGlyph'
import PillTag from '../../components/PillTag/PillTag'
import { profile } from '../../data/profile'
import './Cover.css'

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3)
const easeInOutCubic = (t) => {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export default function Cover({ onEnter }) {
  const prefersReduced = useReducedMotion()
  const [highlighted, setHighlighted] = useState(false)
  const isHighlighted = Boolean(prefersReduced) || highlighted
  const completedRef = useRef(false)

  const sceneRef = useRef(null)
  const wordmarkRef = useRef(null)
  const marqueeRef = useRef(null)
  const cursorRef = useRef(null)

  const finishOpening = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onEnter?.()
  }, [onEnter])

  // Real user interruption: Escape, any key press, or any real click ends sequence immediately
  useEffect(() => {
    if (prefersReduced) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Tab') return
      if (event.key === 'Escape') {
        event.preventDefault()
      }
      finishOpening()
    }

    const handlePointerDown = () => {
      finishOpening()
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [finishOpening, prefersReduced])

  // Single ~4s rAF timeline driving blur clear, curved cursor glide, marquee drag, highlight, and click
  useEffect(() => {
    if (prefersReduced) return undefined

    const sceneEl = sceneRef.current
    const wordEl = wordmarkRef.current
    const marqueeEl = marqueeRef.current
    const cursorEl = cursorRef.current
    if (!sceneEl || !wordEl || !marqueeEl || !cursorEl) {
      finishOpening()
      return undefined
    }

    let rects = null
    const measure = () => {
      try {
        const wRect = wordEl.getBoundingClientRect()
        const padX = Math.max(14, Math.min(28, wRect.width * 0.05))
        const padY = Math.max(10, Math.min(22, wRect.height * 0.14))
        const startX = wRect.left - padX
        const startY = wRect.top - padY
        const endX = wRect.right + padX
        const endY = wRect.bottom + padY
        const boxW = Math.max(1, endX - startX)
        const boxH = Math.max(1, endY - startY)
        const originX = Math.min(window.innerWidth - 36, endX + 56)
        const originY = Math.min(window.innerHeight - 36, endY + 56)
        const centerX = wRect.left + wRect.width * 0.52
        const centerY = wRect.top + wRect.height * 0.54
        rects = { startX, startY, endX, endY, boxW, boxH, originX, originY, centerX, centerY }

        marqueeEl.style.left = `${startX.toFixed(1)}px`
        marqueeEl.style.top = `${startY.toFixed(1)}px`
        marqueeEl.style.width = `${boxW.toFixed(1)}px`
        marqueeEl.style.height = `${boxH.toFixed(1)}px`
      } catch {
        finishOpening()
      }
    }

    measure()
    window.addEventListener('resize', measure, { passive: true })

    let rafId = 0
    const startTime = performance.now()
    let didHighlight = false

    const tick = (now) => {
      if (completedRef.current || !rects) return
      const elapsed = now - startTime
      const { startX, startY, endX, endY, originX, originY, centerX, centerY } = rects

      // 1. 0..700ms: blur 14px -> 0px while cursor fades in at lower right
      const clearT = easeOutCubic(elapsed / 700)
      sceneEl.style.filter = clearT >= 1 ? 'none' : `blur(${((1 - clearT) * 14).toFixed(2)}px)`

      let cx
      let cy
      const cOpacity = clamp01(elapsed / 420)
      let cScale = 1
      let mOpacity = 0
      let mScaleX = 0.001
      let mScaleY = 0.001

      if (elapsed < 700) {
        cx = originX
        cy = originY
      } else if (elapsed < 1450) {
        // 2. 700..1450ms: glide along a slight quadratic curve to top-left start point
        const t = easeInOutCubic((elapsed - 700) / 750)
        const ctrlX = (originX + startX) * 0.5 - 36
        const ctrlY = (originY + startY) * 0.5 + 32
        const inv = 1 - t
        cx = inv * inv * originX + 2 * inv * t * ctrlX + t * t * startX
        cy = inv * inv * originY + 2 * inv * t * ctrlY + t * t * startY
      } else if (elapsed < 1650) {
        // 3a. 1450..1650ms: press pulse at start point
        const p = (elapsed - 1450) / 200
        cx = startX
        cy = startY
        cScale = 1 - 0.18 * Math.sin(p * Math.PI)
      } else if (elapsed < 2600) {
        // 3b. 1650..2600ms: drag diagonally to bottom-right, scaling marquee from origin
        const t = easeInOutCubic((elapsed - 1650) / 950)
        cx = startX + (endX - startX) * t
        cy = startY + (endY - startY) * t
        mOpacity = 1
        mScaleX = Math.max(0.01, t)
        mScaleY = Math.max(0.01, t)
      } else if (elapsed < 3200) {
        // 4. 2600..3200ms: release — highlight wordmark and settle marquee into SelectionFrame
        if (!didHighlight) {
          didHighlight = true
          setHighlighted(true)
        }
        cx = endX
        cy = endY
        mOpacity = 1
        mScaleX = 1
        mScaleY = 1
      } else if (elapsed < 3650) {
        // 5a. 3200..3650ms: move cursor onto the wordmark
        const t = easeInOutCubic((elapsed - 3200) / 450)
        cx = endX + (centerX - endX) * t
        cy = endY + (centerY - endY) * t
        mOpacity = 1
        mScaleX = 1
        mScaleY = 1
      } else if (elapsed < 3950) {
        // 5b. 3650..3950ms: click pulse on the wordmark
        const p = (elapsed - 3650) / 300
        cx = centerX
        cy = centerY
        cScale = 1 - 0.2 * Math.sin(p * Math.PI)
        mOpacity = 1
        mScaleX = 1
        mScaleY = 1
      } else {
        // 5c. ~4000ms: crossfade to dashboard
        finishOpening()
        return
      }

      cursorEl.style.opacity = `${cOpacity.toFixed(3)}`
      cursorEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${cScale.toFixed(3)})`
      marqueeEl.style.opacity = `${mOpacity}`
      marqueeEl.style.transform = `scale(${mScaleX.toFixed(4)}, ${mScaleY.toFixed(4)})`

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', measure)
    }
  }, [finishOpening, prefersReduced])

  return (
    <section className="cover" id="cover" aria-labelledby="cover-heading">
      <div className="cover__controls">
        <button
          type="button"
          className="cover__skip"
          onClick={(event) => {
            event.stopPropagation()
            finishOpening()
          }}
        >
          {prefersReduced ? 'Enter' : 'Skip'}
        </button>
      </div>

      <div ref={sceneRef} className="cover__inner">
        <p className="cover__lockup">
          <strong className="cover__lockup-bold">{profile.roleBold}</strong>{' '}
          <em className="cover__lockup-italic">{profile.roleItalic}</em>
        </p>

        <div
          ref={wordmarkRef}
          className={`cover__wordmark-wrap${
            isHighlighted ? ' cover__wordmark-wrap--highlighted' : ''
          }${prefersReduced ? ' cover__wordmark-wrap--framed' : ''}`}
        >
          <h1 id="cover-heading" className="cover__wordmark" aria-label="Avzeroo">
            <span className="cover__wordmark-text" aria-hidden="true">
              Avzero
              <IdentityGlyph />
            </span>
          </h1>
        </div>

        <PillTag
          label={profile.year}
          actionLabel="Enter portfolio"
          onAction={finishOpening}
        />

        {prefersReduced && (
          <button type="button" className="cover__enter-btn" onClick={finishOpening}>
            Enter portfolio
          </button>
        )}
      </div>

      {!prefersReduced && (
        <>
          <div ref={marqueeRef} className="cover__marquee" aria-hidden="true">
            <span className="cover__handle cover__handle--tl" />
            <span className="cover__handle cover__handle--tr" />
            <span className="cover__handle cover__handle--bl" />
            <span className="cover__handle cover__handle--br" />
          </div>

          <div ref={cursorRef} className="cover__cursor" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
              <path
                d="M2 2L7.5 16L9.8 9.8L16 7.5L2 2Z"
                fill="var(--accent)"
                stroke="var(--accent-ink)"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}
    </section>
  )
}
