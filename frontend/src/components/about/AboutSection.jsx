import './about.css'
import RoundPanel from '../round/RoundPanel'
import AboutHeader from './AboutHeader'
import AboutStory from './AboutStory'

export default function AboutSection() {
  return (
    <section className="about-section" id="about" aria-labelledby="about-title">
      <div className="about-section__inner">
        <div className="about-section__intro-grid">
          <AboutHeader />

          <RoundPanel
            id="about-player-card"
            label="Player card"
            extra="Locked on: background and engineering principles."
            className="about-section__content"
          >
            <AboutStory />
          </RoundPanel>
        </div>
      </div>
    </section>
  )
}
