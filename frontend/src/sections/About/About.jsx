import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame'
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

          <h2 id="about-heading" className="sr-only" tabIndex={-1}>
            About me
          </h2>

          <GlassCard label="About me">
            {profile.aboutParagraphs.map((para) => (
              <p className="about__copy" key={para}>
                {para}
              </p>
            ))}
            <p className="about__school">
              {profile.location} — {profile.city}
            </p>
          </GlassCard>
        </div>

        <div className="about__right">
          <SelectionFrame className="about__portrait-frame">
            <div className="about__portrait-clip">
              <img
                className="about__portrait"
                src={profile.portrait.src}
                alt={profile.portrait.alt}
                width={profile.portrait.width}
                height={profile.portrait.height}
                loading="lazy"
              />
            </div>
          </SelectionFrame>
        </div>
      </div>
    </section>
  )
}
