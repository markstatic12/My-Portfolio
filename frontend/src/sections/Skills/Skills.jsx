import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import './Skills.css'

export default function Skills() {
  return (
    <section
      className="section-view skills"
      id="skills"
      aria-labelledby="skills-heading"
    >
      <div className="section-view__inner skills__inner">
        <header className="skills__head">
          <div className="section-heading-row">
            <span className="section-heading-num" aria-hidden="true">
              03
            </span>
            <HighlighterLabel>Skills</HighlighterLabel>
          </div>
          <h2 id="skills-heading" className="skills__title" tabIndex={-1}>
            <span className="skills__title-line">Capabilities across design,</span>{' '}
            <span className="skills__title-line">frontend, and API integration.</span>
          </h2>
        </header>

        <ul className="skills__groups">
          {profile.capabilityGroups.map((group, index) => (
            <li key={group.id} className="skills__group">
              <div className="skills__group-top">
                <h3 className="skills__group-label">
                  <span className="skills__group-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {group.label}
                </h3>
                <ul className="skills__tools" aria-label={`${group.label} tools`}>
                  {group.tools.map((tool) => (
                    <li key={tool} className="skills__tool">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="skills__desc">{group.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
