import { motion, useReducedMotion } from 'framer-motion'
import HeroActions from './HeroActions'
import HeroBadge from './HeroBadge'
import HeroPortrait from './HeroPortrait'
import HeroSkillPills from './HeroSkillPills'
import './hero.css'

const EASE_OUT: [number, number, number, number] = [0.2, 0.8, 0.2, 1]

type HeroSectionProps = {
  orchestrate?: boolean
}

export default function HeroSection({ orchestrate = false }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const shouldAnimate = orchestrate && !prefersReducedMotion

  const reveal = (delaySeconds: number, durationSeconds = 0.36) =>
    shouldAnimate
      ? {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: durationSeconds, ease: EASE_OUT, delay: delaySeconds + 0.14 },
        }
      : {
          initial: false,
          animate: { opacity: 1, y: 0 },
        }

  return (
    <div className="hero-section" id="home">
      <div className="hero-section__copy">
        <motion.div {...reveal(0, 0.24)}>
          <HeroBadge />
        </motion.div>

        <motion.h1 className="hero-heading" {...reveal(0.12, 0.42)}>
          Frontend systems and UI/UX{' '}
          <span className="hero-heading__secondary">
            built from wireframe to Spring Boot API.
          </span>
        </motion.h1>

        <motion.p className="hero-section__description" {...reveal(0.28, 0.32)}>
          4th-year IT student at CIT-U. I design the flow, build the interface, and connect it to
          the data.
        </motion.p>

        <motion.div {...reveal(0.42, 0.32)}>
          <HeroActions />
        </motion.div>

        <motion.div className="hero-section__stack" {...reveal(0.56, 0.32)}>
          <p>Core stack</p>
          <HeroSkillPills animate={shouldAnimate} />
        </motion.div>
      </div>

      <motion.div className="hero-section__preview" {...reveal(0.32, 0.56)}>
        <HeroPortrait />
      </motion.div>
    </div>
  )
}
