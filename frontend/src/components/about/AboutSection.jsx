import './about.css'
import AboutHeader from './AboutHeader'
import AboutStory from './AboutStory'

export default function AboutSection() {
  return (
    <section className="about-section" id="about" aria-labelledby="about-title">
      <div className="about-section__inner">
        <div className="about-section__intro-grid">
          <AboutHeader />

          <div className="about-section__content">
            <AboutStory />
          </div>
        </div>
      </div>
    </section>
  )
}
