import { motion } from 'framer-motion'
import { aboutStory } from '../../data/aboutContent'
import { fadeUp, staggerGroup } from '../../lib/animations'

export default function AboutStory() {
  return (
    <motion.div
      className="about-story"
      variants={staggerGroup}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      {aboutStory.map((paragraph) => (
        <motion.p key={paragraph} variants={fadeUp}>
          {paragraph}
        </motion.p>
      ))}
    </motion.div>
  )
}
