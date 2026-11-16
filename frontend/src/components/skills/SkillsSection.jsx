import { motion } from 'framer-motion'
import Threads from '../Threads'
import { skillGroups } from '../../data/skillsContent'
import './skills.css'

export default function SkillsSection() {
  return (
    <section className="skills-section" id="skills" aria-labelledby="skills-title">
      <div className="skills-section__threads-background" aria-hidden="true">
        <Threads
          color={[0.72, 0.58, 1]}
          amplitude={1.2}
          distance={0.45}
          enableMouseInteraction={false}
        />
      </div>
      <div className="skills-section__radial" aria-hidden="true" />
      <div className="skills-section__overlay" aria-hidden="true" />

      <div className="skills-section__inner">
        <div className="skills-section__header">
          <p className="skills-section__eyebrow">SKILLS</p>
          <h2 id="skills-title">Tools I use to build polished products.</h2>
          <p>
            A focused stack for shaping thoughtful interfaces, reliable frontends,
            and practical full-stack applications.
          </p>
        </div>

        <motion.div
          className="skills-ambient"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.28 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          <div className="skills-grid" aria-label="Skill groups">
            {skillGroups.map((group) => (
              <article className="skill-card" key={group.title}>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
                <div className="skill-card__chips">
                  {group.skills.map((skill) => (
                    <span className="skill-chip" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
