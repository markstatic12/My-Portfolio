import { useEffect, useRef, useState } from 'react'
import './crosshair-cursor.css'

const INTERACTIVE_OR_TEXT_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [contenteditable], .blueprint-lens__stage, p, h1, h2, h3, h4, h5, h6, li, dt, dd, label, code, pre'

export default function CrosshairCursor({ enabled = true, motion = 'system' }) {
  const cursorRef = useRef(null)
  const targetRef = useRef({ x: -100, y: -100 })
  const currentRef = useRef({ x: -100, y: -100 })
  const rafRef = useRef(0)
  const [visible, setVisible] = useState(false)
  const [suppressed, setSuppressed] = useState(false)
  const [eligible, setEligible] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const computeEligible = () => {
      const motionOff = motion === 'reduced' || motion === 'off' || motionQuery.matches
      setEligible(enabled && pointerQuery.matches && !motionOff)
    }

    computeEligible()
    pointerQuery.addEventListener('change', computeEligible)
    motionQuery.addEventListener('change', computeEligible)
    return () => {
      pointerQuery.removeEventListener('change', computeEligible)
      motionQuery.removeEventListener('change', computeEligible)
    }
  }, [enabled, motion])

  useEffect(() => {
    if (typeof document === 'undefined') return undefined
    if (eligible && visible && !suppressed) {
      document.body.classList.add('crosshair-active-surface')
    } else {
      document.body.classList.remove('crosshair-active-surface')
    }
    return () => {
      document.body.classList.remove('crosshair-active-surface')
    }
  }, [eligible, visible, suppressed])

  useEffect(() => {
    if (!eligible) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
      return undefined
    }

    const startLoop = () => {
      if (rafRef.current) return
      const tick = () => {
        const dx = targetRef.current.x - currentRef.current.x
        const dy = targetRef.current.y - currentRef.current.y
        if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) {
          currentRef.current.x = targetRef.current.x
          currentRef.current.y = targetRef.current.y
          if (cursorRef.current) {
            cursorRef.current.style.transform = `translate3d(${currentRef.current.x}px, ${currentRef.current.y}px, 0)`
          }
          rafRef.current = 0
          return
        }
        currentRef.current.x += dx * 0.35
        currentRef.current.y += dy * 0.35
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${currentRef.current.x}px, ${currentRef.current.y}px, 0)`
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    const handlePointerMove = (event) => {
      targetRef.current = { x: event.clientX, y: event.clientY }
      setVisible(true)
      const targetEl = event.target instanceof Element ? event.target : null
      setSuppressed(Boolean(targetEl?.closest(INTERACTIVE_OR_TEXT_SELECTOR)))
      startLoop()
    }

    const handleLeaveWindow = () => {
      setVisible(false)
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', handleLeaveWindow)
    window.addEventListener('blur', handleLeaveWindow)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
      document.removeEventListener('pointermove', handlePointerMove)
      document.documentElement.removeEventListener('mouseleave', handleLeaveWindow)
      window.removeEventListener('blur', handleLeaveWindow)
    }
  }, [eligible])

  if (!eligible) return null

  return (
    <div
      ref={cursorRef}
      className={`crosshair-cursor${visible && !suppressed ? ' crosshair-cursor--visible' : ''}`}
      aria-hidden="true"
    >
      <span className="crosshair-cursor__dot" />
      <span className="crosshair-cursor__arm crosshair-cursor__arm--top" />
      <span className="crosshair-cursor__arm crosshair-cursor__arm--right" />
      <span className="crosshair-cursor__arm crosshair-cursor__arm--bottom" />
      <span className="crosshair-cursor__arm crosshair-cursor__arm--left" />
    </div>
  )
}
