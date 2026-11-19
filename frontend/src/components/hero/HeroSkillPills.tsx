import { motion } from 'framer-motion'

const skills = ['React', 'TypeScript', 'UI/UX Design', 'Next.js', 'Tailwind CSS', 'Spring Boot']

type HeroSkillPillsProps = {
  animate?: boolean
}

export default function HeroSkillPills({ animate = false }: HeroSkillPillsProps) {
  return (
    <div className="hero-skills" aria-label="Frontend and design strengths">
      {skills.map((skill, index) => (
        <motion.span
          className="hero-skill"
          key={skill}
          initial={animate ? { opacity: 0, y: 12 } : false}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.42, ease: 'easeOut', delay: index * 0.06 }}
        >
          {skill}
        </motion.span>
      ))}
    </div>
  )
}
