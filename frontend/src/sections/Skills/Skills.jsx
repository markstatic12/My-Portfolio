import GlassCard from '../../components/GlassCard/GlassCard'
import GlassTile from '../../components/GlassTile/GlassTile'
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

        <div className="skills__showcase">
          <svg
            className="skills__streak"
            viewBox="0 0 640 160"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="skills-streak-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
                <stop offset="45%" stopColor="var(--accent)" stopOpacity="0.45" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M12 120C160 28 380 142 628 36"
              stroke="url(#skills-streak-grad)"
              strokeWidth="1.5"
            />
          </svg>

          <div
            className="glass-tile-cascade glass-tile-cascade--lg"
            role="group"
            aria-label="Core tool stack"
          >
            {profile.toolStack.map((tool, index) => (
              <GlassTile
                key={tool.id}
                id={tool.id}
                name={tool.name}
                primary={tool.id === 'figma'}
                size="lg"
                index={index}
              />
            ))}
          </div>
        </div>

        <ul className="skills__grid">
          {profile.capabilityGroups.map((group, index) => (
            <li key={group.id} className="skills__item">
              <GlassCard label={group.label} variant={index === 0 ? 'light' : 'dark'}>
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
