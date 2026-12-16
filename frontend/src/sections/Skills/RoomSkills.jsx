import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import './RoomSkills.css'

// Skills, as shown in the 3D journey: left-aligned capability summary over
// the 3D over-the-shoulder desk view.
export default function RoomSkills() {
  return (
    <section className="room-skills" id="skills" aria-labelledby="room-skills-heading">
      <div className="room-skills__panel">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            03
          </span>
          <HighlighterLabel>Skills</HighlighterLabel>
        </div>

        <h2 id="room-skills-heading" className="room-skills__headline">
          Capabilities across design,{' '}
          <em className="room-skills__accent">frontend,</em> and API integration.
        </h2>

        <ul className="room-skills__groups">
          {profile.capabilityGroups.map((group, index) => (
            <li key={group.id} className="room-skills__group">
              <div className="room-skills__group-top">
                <h3 className="room-skills__group-label">
                  <span className="room-skills__group-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {group.label}
                </h3>
                <ul className="room-skills__tools" aria-label={`${group.label} tools`}>
                  {group.tools.map((tool) => (
                    <li key={tool} className="room-skills__tool">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="room-skills__desc">{group.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
