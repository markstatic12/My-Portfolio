import { useState } from 'react'
import { motion } from 'framer-motion'
import BlurText from '../BlurText'
import HeroActions from './HeroActions'
import HeroBadge from './HeroBadge'
import HeroPortrait from './HeroPortrait'
import HeroSkillPills from './HeroSkillPills'
import './hero.css'

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
}

export default function HeroSection() {
  const [heroLoaded, setHeroLoaded] = useState(false)

  return (
    <div className="hero-section" id="home">
      <motion.div
        className="hero-section__copy"
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeUp}>
          <HeroBadge />
        </motion.div>

        <BlurText
          text="I design and build polished digital experiences."
          className="hero-heading hero-heading-blur"
          animateBy="words"
          direction="top"
          delay={120}
          stepDuration={0.35}
          onAnimationComplete={() => setHeroLoaded(true)}
        />

        {heroLoaded && (
          <motion.p
            className="hero-section__description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.1 }}
          >
            I am a frontend-focused developer who cares deeply about UI/UX design,
            clean code, and user-centered thinking. I build interfaces that feel
            modern, purposeful, and easy to use.
          </motion.p>
        )}

        {heroLoaded && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
          >
            <HeroActions />
          </motion.div>
        )}

        {heroLoaded && (
          <motion.div
            className="hero-section__stack"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.28 }}
          >
            <p>Focused on</p>
            <HeroSkillPills animate />
          </motion.div>
        )}
      </motion.div>

      <motion.div
        className="hero-section__preview"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.22 }}
      >
        <HeroPortrait />
      </motion.div>
    </div>
  )
}
