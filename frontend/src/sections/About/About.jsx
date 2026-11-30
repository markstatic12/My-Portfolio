import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame'
import ToolStack from '../../components/ToolStack/ToolStack'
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
            {profile.fullName}
          </h2>

          <GlassCard label="About me">
            {profile.aboutParagraphs.map((para) => (
              <p className="about__copy" key={para}>
                {para}
              </p>
            ))}
            <p className="about__meta">
              {profile.location} — {profile.city}
            </p>
          </GlassCard>
        </div>

        <div className="about__right">
          <SelectionFrame className="about__portrait-frame">
            <img
              className="about__portrait"
              src={profile.portrait.src}
              alt={profile.portrait.alt}
              width={profile.portrait.width}
              height={profile.portrait.height}
              loading="lazy"
            />
          </SelectionFrame>
          <ToolStack tools={profile.toolStack} />
        </div>
      </div>
    </section>
  )
}
