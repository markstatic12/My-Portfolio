import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import './Skills.css'

export default function Skills() {
  return (
    <section className="section-view skills" id="skills" aria-labelledby="skills-heading">
      <div className="section-view__inner">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            03
          </span>
          <HighlighterLabel>Skills</HighlighterLabel>
        </div>
        <h2 id="skills-heading" className="section-view__title" tabIndex={-1}>
          Capabilities across design, frontend, and API integration.
        </h2>

        <ul className="skills__grid">
          {profile.capabilityGroups.map((group) => (
            <li key={group.id} className="skills__item">
              <GlassCard label={group.label}>
                <p className="skills__desc">{group.description}</p>
                <ul className="skills__tools" aria-label={`${group.label} tools`}>
                  {group.tools.map((tool) => (
                    <li key={tool} className="skills__tool">
                      {tool}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
