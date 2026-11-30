import { motion, useReducedMotion } from 'framer-motion'
import './IdentityGlyph.css'

export default function IdentityGlyph({ initials = 'MC', animateEntrance = false }) {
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
          ? { duration: 0.35, delay: 0.95, ease: [0.2, 0.8, 0.2, 1] }
          : { duration: 0 }
      }
    >
      <span className="identity-glyph__mark">{initials}</span>
    </motion.span>
  )
}
