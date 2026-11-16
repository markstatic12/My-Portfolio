import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import './blueprint-lens.css'

/**
 * Reusable Blueprint Lens component (portfolio-signature-interaction).
 * Reveals an inverted blueprint layer beneath the final UI via pointer lens,
 * touch drag/tap, or keyboard toggle.
 */
export default function BlueprintLens({
  finalLayer,
  blueprintLayer,
  annotations = [],
  radius = 130,
  label = 'Project blueprint inspection',
}) {
  const stageRef = useRef(null)
  const targetRef = useRef({ x: 50, y: 50 })
  const currentRef = useRef({ x: 50, y: 50 })
  const rafRef = useRef(0)
  const activeRef = useRef(false)
  const dragMovedRef = useRef(false)

  const [isPointerActive, setIsPointerActive] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [isFullBlueprint, setIsFullBlueprint] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [lensPos, setLensPos] = useState({ x: 50, y: 50 })
  const [selectedAnnIndex, setSelectedAnnIndex] = useState(0)

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const applyVars = (xPct, yPct) => {
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--mx', `${xPct}%`)
    el.style.setProperty('--my', `${yPct}%`)
  }

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const startLoop = () => {
    if (rafRef.current) return
    const tick = () => {
      const dx = targetRef.current.x - currentRef.current.x
      const dy = targetRef.current.y - currentRef.current.y

      if (prefersReducedMotion || (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08)) {
        currentRef.current.x = targetRef.current.x
        currentRef.current.y = targetRef.current.y
        applyVars(currentRef.current.x, currentRef.current.y)
        setLensPos({ x: currentRef.current.x, y: currentRef.current.y })
        rafRef.current = 0
        if (!activeRef.current) return
        return
      }

      currentRef.current.x += dx * 0.22
      currentRef.current.y += dy * 0.22
      applyVars(currentRef.current.x, currentRef.current.y)
      setLensPos({ x: currentRef.current.x, y: currentRef.current.y })
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const updatePointerTarget = (clientX, clientY) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const xPct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    const yPct = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100))
    targetRef.current = { x: xPct, y: yPct }
    if (prefersReducedMotion) {
      currentRef.current = { x: xPct, y: yPct }
      applyVars(xPct, yPct)
      setLensPos({ x: xPct, y: yPct })
    } else {
      startLoop()
    }
  }

  const handlePointerEnter = (event) => {
    if (event.pointerType === 'touch') return
    activeRef.current = true
    setIsPointerActive(true)
    setHasInteracted(true)
    updatePointerTarget(event.clientX, event.clientY)
  }

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch' && !isPressed) return
    if (event.pointerType === 'touch') dragMovedRef.current = true
    activeRef.current = true
    setIsPointerActive(true)
    setHasInteracted(true)
    updatePointerTarget(event.clientX, event.clientY)
  }

  const handlePointerDown = (event) => {
    setHasInteracted(true)
    dragMovedRef.current = false
    setIsPressed(true)
    activeRef.current = true
    setIsPointerActive(true)
    updatePointerTarget(event.clientX, event.clientY)
  }

  const handlePointerUp = (event) => {
    setIsPressed(false)
    if (event.pointerType === 'touch' && !dragMovedRef.current) {
      setIsFullBlueprint((prev) => !prev)
    }
    if (event.pointerType === 'touch') {
      activeRef.current = false
      setIsPointerActive(false)
    }
  }

  const handlePointerLeave = () => {
    activeRef.current = false
    setIsPressed(false)
    setIsPointerActive(false)
  }

  const handleAnnotationKeyDown = (event, index) => {
    if (annotations.length === 0) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      setSelectedAnnIndex((index + 1) % annotations.length)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      setSelectedAnnIndex((index - 1 + annotations.length) % annotations.length)
    }
  }

  const activeAnn = annotations[selectedAnnIndex] ?? null

  const stageClass = [
    'blueprint-lens__stage',
    isPointerActive ? 'blueprint-lens__stage--active' : '',
    isPressed ? 'blueprint-lens__stage--pressed' : '',
    isFullBlueprint ? 'blueprint-lens__stage--full' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="blueprint-lens" style={{ '--lens-radius': `${radius}px` }}>
      <div className="blueprint-lens__toolbar">
        <p className={`blueprint-lens__hint${hasInteracted ? ' blueprint-lens__hint--seen' : ''}`}>
          {isFullBlueprint
            ? 'Blueprint layer active.'
            : 'Move pointer or drag to inspect blueprint; tap or toggle for full view.'}
        </p>
        <button
          type="button"
          className="blueprint-lens__toggle"
          aria-pressed={isFullBlueprint}
          onClick={() => {
            setHasInteracted(true)
            setIsFullBlueprint((prev) => !prev)
          }}
        >
          {isFullBlueprint ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          <span>{isFullBlueprint ? 'Show final UI' : 'Inspect blueprint'}</span>
        </button>
      </div>

      <div
        ref={stageRef}
        className={stageClass}
        role="region"
        aria-label={label}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      >
        <div className="blueprint-lens__layer blueprint-lens__layer--final">{finalLayer}</div>

        <div className="blueprint-lens__layer blueprint-lens__layer--blueprint">
          <div className="blueprint-lens__blueprint-grid-wash" aria-hidden="true" />
          <div className="blueprint-lens__blueprint-content">
            {blueprintLayer ?? (
              <div className="blueprint-lens__wireframe-box">
                <div className="blueprint-lens__wireframe-bar">
                  tokens: --surface / --line / --violet / --lavender
                </div>
                <div className="blueprint-lens__wireframe-body">
                  <div className="blueprint-lens__wireframe-pane">Primary canvas &amp; flow</div>
                  <div className="blueprint-lens__wireframe-pane">State &amp; metadata</div>
                </div>
                <div className="blueprint-lens__wireframe-bar">16:10 layout grid (32px)</div>
              </div>
            )}
          </div>
        </div>

        {annotations.map((ann) => {
          const dist = Math.hypot(lensPos.x - ann.x, lensPos.y - ann.y)
          const isVisible = isFullBlueprint || (isPointerActive && dist < 24)
          return (
            <span
              key={ann.id}
              className={`blueprint-lens__pin${isVisible ? ' blueprint-lens__pin--visible' : ''}`}
              style={{ left: `${ann.x}%`, top: `${ann.y}%` }}
              aria-hidden="true"
            >
              {ann.title}
            </span>
          )
        })}

        {!hasInteracted && !isFullBlueprint && (
          <div className="blueprint-lens__affordance" aria-hidden="true" />
        )}
        <div className="blueprint-lens__ring" aria-hidden="true" />
      </div>

      {annotations.length > 0 && (
        <>
          <div className="blueprint-lens__annotations-bar" role="group" aria-label="Blueprint annotations">
            {annotations.map((ann, index) => (
              <button
                key={ann.id}
                type="button"
                className={`blueprint-lens__annotation-btn${
                  index === selectedAnnIndex ? ' blueprint-lens__annotation-btn--selected' : ''
                }`}
                aria-pressed={index === selectedAnnIndex}
                onClick={() => {
                  setHasInteracted(true)
                  setSelectedAnnIndex(index)
                }}
                onKeyDown={(event) => handleAnnotationKeyDown(event, index)}
              >
                {ann.title}
              </button>
            ))}
          </div>
          {activeAnn && (
            <p className="blueprint-lens__annotation-detail" aria-live="polite">
              <strong>{activeAnn.title}:</strong> {activeAnn.detail}
            </p>
          )}
        </>
      )}
    </div>
  )
}
