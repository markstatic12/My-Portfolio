import { motion, useReducedMotion } from 'framer-motion'
import './SelectionFrame.css'

const HANDLE_POSITIONS = ['tl', 'tm', 'tr', 'mr', 'br', 'bm', 'bl', 'ml']

export default function SelectionFrame({
  children,
  animateEntrance = false,
  showCursor = false,
  onSelect,
  ariaLabel,
  className = '',
}) {
  const prefersReduced = useReducedMotion()
  const shouldAnimate = animateEntrance && !prefersReduced
  const Tag = onSelect ? 'button' : 'div'

  return (
    <Tag
      type={onSelect ? 'button' : undefined}
      onClick={onSelect}
      aria-label={onSelect ? ariaLabel : undefined}
      className={`selection-frame${onSelect ? ' selection-frame--interactive' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      <svg className="selection-frame__border" aria-hidden="true">
        <motion.rect
          x="0.5"
          y="0.5"
          width="calc(100% - 1px)"
          height="calc(100% - 1px)"
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="1"
          strokeDasharray="6 6"
          initial={shouldAnimate ? { pathLength: 0, opacity: 0.3 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={
            shouldAnimate
              ? { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }
              : { duration: 0 }
          }
        />
      </svg>

      {HANDLE_POSITIONS.map((pos, index) => (
        <motion.span
          key={pos}
          className={`selection-frame__handle selection-frame__handle--${pos}`}
          aria-hidden="true"
          initial={shouldAnimate ? { scale: 0, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            shouldAnimate
              ? {
                  duration: 0.14,
                  delay: 0.34 + index * 0.06,
                  ease: [0.2, 0.8, 0.2, 1],
                }
              : { duration: 0 }
          }
        />
      ))}

      {showCursor && (
        <motion.span
          className="selection-frame__cursor"
          aria-hidden="true"
          initial={shouldAnimate ? { x: 24, y: 24, opacity: 0, scale: 1 } : false}
          animate={
            shouldAnimate
              ? {
                  x: [24, 0, 0, 0],
                  y: [24, 0, 0, 0],
                  opacity: [0, 1, 1, 1],
                  scale: [1, 1, 0.84, 1],
                }
              : { x: 0, y: 0, opacity: 1, scale: 1 }
          }
          transition={
            shouldAnimate
              ? {
                  duration: 0.5,
                  delay: 0.72,
                  times: [0, 0.55, 0.78, 1],
                  ease: [0.2, 0.8, 0.2, 1],
                }
              : { duration: 0 }
          }
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M2 2L7.5 16L9.8 9.8L16 7.5L2 2Z"
              fill="var(--accent)"
              stroke="var(--accent-ink)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>
      )}

      <span className="selection-frame__content">{children}</span>
    </Tag>
  )
}
