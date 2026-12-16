import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import './Experience.css'

export default function Experience() {
  return (
    <section
      className="section-view experience"
      id="experience"
      aria-labelledby="experience-heading"
    >
      <div className="section-view__inner">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            05
          </span>
          <HighlighterLabel>Experience</HighlighterLabel>
        </div>
        <h2 id="experience-heading" className="section-view__title" tabIndex={-1}>
          Academic track and engineering milestones.
        </h2>

        <div className="experience__grid">
          <GlassCard label="Current track" variant="light">
            <h3 className="experience__item-title">{profile.location}</h3>
            <p className="experience__text">{profile.experienceNote}</p>
          </GlassCard>

          <GlassCard label="Roles &amp; certifications">
            <h3 className="experience__item-title">Verified roles</h3>
            <p className="experience__placeholder">
              Content needed: real internships, freelance roles, or certifications with dates.
            </p>
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
