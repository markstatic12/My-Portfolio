import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import type { MouseEvent } from 'react'

const tags = ['React', 'Spring Boot', 'MySQL']

export default function FeaturedProject() {
  const prefersReducedMotion = useReducedMotion()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 130, damping: 22, mass: 0.4 })
  const smoothY = useSpring(pointerY, { stiffness: 130, damping: 22, mass: 0.4 })
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5])
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5])

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5)
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5)
  }

  const handleMouseLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.article
      className="featured-project"
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      style={prefersReducedMotion ? undefined : { rotateX, rotateY }}
      animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
      transition={
        prefersReducedMotion
          ? undefined
          : {
              y: {
                duration: 7,
                ease: 'easeInOut',
                repeat: Infinity,
              },
            }
      }
      whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
    >
      <div className="featured-project__topbar">
        <div className="featured-project__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="featured-project__status">In development</span>
      </div>

      <div className="featured-project__visual" role="img" aria-label="EduTrack product interface preview">
        <div className="preview-sidebar" />
        <div className="preview-main">
          <div className="preview-toolbar" />
          <div className="preview-list">
            <span />
            <span />
            <span />
          </div>
          <div className="preview-panel" />
        </div>
      </div>

      <div className="featured-project__content">
        <div>
          <p className="featured-project__eyebrow">Featured build</p>
          <h2>EduTrack Management System</h2>
        </div>
        <p>
          A clean web platform designed to help schools manage student records,
          attendance, and academic workflows with less friction.
        </p>
        <div className="featured-project__footer">
          <div className="featured-project__tags" aria-label="Project technologies">
            {tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <a className="featured-project__action" href="#projects" aria-label="View EduTrack project details">
            View
          </a>
        </div>
      </div>
    </motion.article>
  )
}
