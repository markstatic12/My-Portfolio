import { motion, useReducedMotion } from 'framer-motion'
import './IdentityGlyph.css'

export default function IdentityGlyph({ animateEntrance = false }) {
  const prefersReduced = useReducedMotion()
  const shouldAnimate = animateEntrance && !prefersReduced

  return (
    <motion.span
      className="identity-glyph"
      aria-hidden="true"
      initial={shouldAnimate ? { opacity: 0.45, scale: 0.92 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={
        shouldAnimate
          ? { duration: 0.35, delay: 0.9, ease: [0.2, 0.8, 0.2, 1] }
          : { duration: 0 }
      }
    >
      <svg className="identity-glyph__crosshair" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 3V7M12 17V21M3 12H7M17 12H21"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </motion.span>
  )
}
