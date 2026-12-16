import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import './RoomAbout.css'

// About, as shown in the 3D journey: the camera holds inside the room on him
// at his desk while this text sits beside him. CityScene sets the wrapper's
// opacity from the scroll; this component is static. The full About window
// (portrait, guides) is still used by the no-WebGL / reduced-motion fallback.
const FACT_LABELS = ['Location', 'Year', 'Focus', 'Availability']

export default function RoomAbout() {
  const facts = profile.aboutFacts.filter((f) => FACT_LABELS.includes(f.label))

  return (
    <section className="room-about" id="about" aria-labelledby="room-about-heading">
      <div className="room-about__panel">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            02
          </span>
          <HighlighterLabel>About</HighlighterLabel>
        </div>

        <h2 id="room-about-heading" className="room-about__headline">
          I design and build interfaces where every element has{' '}
          <em className="room-about__accent">a clear job.</em>
        </h2>

        <p className="room-about__copy">{profile.aboutParagraphs[0]}</p>

        <dl className="room-about__facts">
          {facts.map((f) => (
            <div key={f.label} className="room-about__fact">
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
