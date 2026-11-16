import { motion } from 'framer-motion'
import { fadeUp, staggerGroup } from '../../lib/animations'

export default function AboutHeader() {
  return (
    <motion.div
      className="about-header"
      variants={staggerGroup}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
    >
      <motion.p className="about-eyebrow" variants={fadeUp}>
        Player card &amp; career
      </motion.p>
      <motion.h2 id="about-title" variants={fadeUp}>
        Why I build
        <span>the way I build.</span>
      </motion.h2>
      <motion.p className="about-intro" variants={fadeUp}>
        A slower look at the principles behind the interface, the code, and the decisions that shape the work.
      </motion.p>
    </motion.div>
  )
}
