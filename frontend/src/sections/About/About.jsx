import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { profile } from '../../data/profile'
import './About.css'

export default function About() {
  return (
    <section className="section-view about" id="about" aria-labelledby="about-heading">
      <div className="section-view__inner about__grid">
        <div className="about__left">
          <div className="section-heading-row">
            <span className="section-heading-num" aria-hidden="true">
              02
            </span>
            <HighlighterLabel>About</HighlighterLabel>
          </div>
          <h2 id="about-heading" className="section-view__title" tabIndex={-1}>
            Background and approach.
          </h2>

          <GlassCard label="About me">
            {profile.aboutParagraphs.map((para) => (
              <p className="about__copy" key={para}>
                {para}
              </p>
            ))}
          </GlassCard>
        </div>

        <div className="about__right">
          <GlassCard label="Facts" className="about__facts-card">
            <dl className="about__facts">
              {profile.aboutFacts.map((fact) => (
                <div className="about__fact" key={fact.label}>
                  <dt className="about__fact-label">{fact.label}</dt>
                  <dd className="about__fact-value">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
