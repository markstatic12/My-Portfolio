import { useCallback, useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import IdentityGlyph from '../../components/IdentityGlyph/IdentityGlyph'
import PillTag from '../../components/PillTag/PillTag'
import { profile } from '../../data/profile'
import './Cover.css'

function OpeningScene({ contentRef = null, ariaHidden = false, onPillAction = null }) {
  return (
    <div className="cover__scene" aria-hidden={ariaHidden || undefined}>
      <div ref={contentRef} className="cover__inner">
        <p className="cover__lockup">
          <strong className="cover__lockup-bold">{profile.roleBold}</strong>{' '}
          <em className="cover__lockup-italic">{profile.roleItalic}</em>
        </p>

        <div className="cover__wordmark-wrap">
          {ariaHidden ? (
            <span className="cover__wordmark">
              <span className="cover__wordmark-text">
                Avzero
                <IdentityGlyph />
              </span>
            </span>
          ) : (
            <h1 id="cover-heading" className="cover__wordmark" aria-label="Avzeroo">
              <span className="cover__wordmark-text" aria-hidden="true">
                Avzero
                <IdentityGlyph />
              </span>
            </h1>
          )}
        </div>

        <PillTag
          label={profile.year}
          actionLabel={ariaHidden ? undefined : 'Enter portfolio'}
          onAction={ariaHidden ? undefined : onPillAction}
        />
      </div>
    </div>
  )
}

export default function Cover({ onEnter }) {
  const prefersReduced = useReducedMotion()
  const completedRef = useRef(false)

  const contentRef = useRef(null)
  const marqueeRef = useRef(null)
  const boundsRef = useRef({
    startX: 0,
    startY: 0,
    endX: 0,
    endY: 0,
    vw: 1200,
    vh: 800,
    originX: 800,
    originY: 600,
    centerX: 600,
    centerY: 400,
  })

  const dragProgress = useMotionValue(prefersReduced ? 1 : 0)
  const marqueeOpacity = useMotionValue(0)
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const cursorOpacity = useMotionValue(0)
  const cursorScale = useMotionValue(1)

  const sharpClipPath = useTransform(dragProgress, (t) => {
    if (prefersReduced) return 'inset(0px 0px 0px 0px)'
    const { startX, startY, endX, endY, vw, vh } = boundsRef.current
    const curX = startX + (endX - startX) * t
    const curY = startY + (endY - startY) * t
    const top = Math.max(0, startY)
    const left = Math.max(0, startX)
    const right = Math.max(0, vw - curX)
    const bottom = Math.max(0, vh - curY)
    return `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px)`
  })

  const marqueeScale = useTransform(dragProgress, (t) => Math.max(0.001, t))

  const finishOpening = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onEnter?.()
  }, [onEnter])

  // Skip on Escape, Enter, any key press (except Tab), or any real pointer click
  useEffect(() => {
    if (prefersReduced) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Tab') return
      if (event.key === 'Escape' || event.key === 'Enter') {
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

  // Scripted ~4s timeline using framer-motion motion values (measured once after fonts ready)
  useEffect(() => {
    if (prefersReduced) return undefined

    let cancelled = false
    const controls = []

    const measureOnce = () => {
      const el = contentRef.current
      const marqueeEl = marqueeRef.current
      if (!el) return false
      const rect = el.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight
      const pad = vw < 480 ? 16 : 32
      const glyphExtra = vw < 480 ? 8 : 16
      const startX = Math.max(8, rect.left - pad)
      const startY = Math.max(8, rect.top - pad)
      const endX = Math.min(vw - 8, rect.right + pad + glyphExtra)
      const endY = Math.min(vh - 8, rect.bottom + pad)
      const originX = Math.min(vw - 28, endX + 48)
      const originY = Math.min(vh - 28, endY + 48)
      const centerX = rect.left + rect.width * 0.5
      const centerY = rect.top + rect.height * 0.52

      boundsRef.current = { startX, startY, endX, endY, vw, vh, originX, originY, centerX, centerY }

      if (marqueeEl) {
        marqueeEl.style.left = `${startX.toFixed(1)}px`
        marqueeEl.style.top = `${startY.toFixed(1)}px`
        marqueeEl.style.width = `${Math.max(1, endX - startX).toFixed(1)}px`
        marqueeEl.style.height = `${Math.max(1, endY - startY).toFixed(1)}px`
      }
      return true
    }

    const run = async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready
      }
      if (cancelled) return

      if (!measureOnce()) {
        finishOpening()
        return
      }

      const b = boundsRef.current
      cursorX.set(b.originX)
      cursorY.set(b.originY)

      // 1. Fade in fake cursor at lower right while scene stays blurred
      const fadeIn = animate(cursorOpacity, 1, { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] })
      controls.push(fadeIn)
      await fadeIn.finished
      if (cancelled) return

      // 2. Glide along slight curve to top-left of box
      const { startX, startY, originX, originY } = boundsRef.current
      const ctrlX = (originX + startX) * 0.5 - 32
      const ctrlY = (originY + startY) * 0.5 + 28
      const glideX = animate(cursorX, [originX, ctrlX, startX], {
        duration: 0.78,
        ease: [0.2, 0.8, 0.2, 1],
      })
      const glideY = animate(cursorY, [originY, ctrlY, startY], {
        duration: 0.78,
        ease: [0.2, 0.8, 0.2, 1],
      })
      controls.push(glideX, glideY)
      await Promise.all([glideX.finished, glideY.finished])
      if (cancelled) return

      // 3a. Press pulse
      const press = animate(cursorScale, [1, 0.82, 1], { duration: 0.22 })
      controls.push(press)
      await press.finished
      if (cancelled) return

      // 3b. Drag diagonally across full composition; sharp clip-path & marquee grow together
      marqueeOpacity.set(1)
      const { endX, endY, centerX, centerY } = boundsRef.current
      const dragProg = animate(dragProgress, 1, { duration: 1.05, ease: [0.2, 0.8, 0.2, 1] })
      const dragX = animate(cursorX, endX, { duration: 1.05, ease: [0.2, 0.8, 0.2, 1] })
      const dragY = animate(cursorY, endY, { duration: 1.05, ease: [0.2, 0.8, 0.2, 1] })
      controls.push(dragProg, dragX, dragY)
      await Promise.all([dragProg.finished, dragX.finished, dragY.finished])
      if (cancelled) return

      // 4. Pause briefly on sharp composition inside marquee, then move onto wordmark
      const moveX = animate(cursorX, centerX, {
        duration: 0.52,
        delay: 0.45,
        ease: [0.2, 0.8, 0.2, 1],
      })
      const moveY = animate(cursorY, centerY, {
        duration: 0.52,
        delay: 0.45,
        ease: [0.2, 0.8, 0.2, 1],
      })
      controls.push(moveX, moveY)
      await Promise.all([moveX.finished, moveY.finished])
      if (cancelled) return

      // 5. Click pulse, then crossfade to dashboard
      const click = animate(cursorScale, [1, 0.8, 1], { duration: 0.26 })
      controls.push(click)
      await click.finished
      if (cancelled) return

      finishOpening()
    }

    run().catch(() => {
      finishOpening()
    })

    return () => {
      cancelled = true
      controls.forEach((ctrl) => ctrl.stop?.())
    }
  }, [
    cursorOpacity,
    cursorScale,
    cursorX,
    cursorY,
    dragProgress,
    finishOpening,
    marqueeOpacity,
    prefersReduced,
  ])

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

      {/* Bottom layer: static 18px blurred scene */}
      {!prefersReduced && (
        <div className="cover__layer cover__layer--blurred" aria-hidden="true">
          <OpeningScene ariaHidden />
        </div>
      )}

      {/* Top layer: sharp scene clipped to marquee box */}
      <motion.div
        className="cover__layer cover__layer--sharp"
        style={{ clipPath: sharpClipPath }}
      >
        <OpeningScene contentRef={contentRef} onPillAction={finishOpening} />
      </motion.div>

      {prefersReduced && (
        <div className="cover__reduced-actions">
          <button type="button" className="cover__enter-btn" onClick={finishOpening}>
            Enter portfolio
          </button>
        </div>
      )}

      {/* Marquee border & handles synchronized with sharp clip-path */}
      {!prefersReduced && (
        <>
          <motion.div
            ref={marqueeRef}
            className="cover__marquee"
            style={{
              opacity: marqueeOpacity,
              scaleX: marqueeScale,
              scaleY: marqueeScale,
            }}
            aria-hidden="true"
          >
            <span className="cover__handle cover__handle--tl" />
            <span className="cover__handle cover__handle--tr" />
            <span className="cover__handle cover__handle--bl" />
            <span className="cover__handle cover__handle--br" />
          </motion.div>

          <motion.div
            className="cover__cursor"
            style={{
              x: cursorX,
              y: cursorY,
              opacity: cursorOpacity,
              scale: cursorScale,
            }}
            aria-hidden="true"
          >
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
              <path
                d="M2 2L7.5 16L9.8 9.8L16 7.5L2 2Z"
                fill="var(--accent)"
                stroke="var(--accent-ink)"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </>
      )}
    </section>
  )
}
