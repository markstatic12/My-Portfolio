import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame'
import { profile } from '../../data/profile'
import { journeyStore, useJourney } from '../../scene3d/journeyStore'
import './About.css'

export default function About() {
  const { workflowFocus } = useJourney()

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

          <div className="about__body">
            <h2 id="about-heading" className="about__headline" tabIndex={-1}>
              I design and build interfaces where every element has{' '}
              <span
                className={`about__phrase${workflowFocus === 'figma' ? ' is-highlighted' : ''}`}
                tabIndex={0}
                onMouseEnter={() => journeyStore.setWorkflowFocus('figma')}
                onMouseLeave={() => journeyStore.setWorkflowFocus(null)}
                onFocus={() => journeyStore.setWorkflowFocus('figma')}
                onBlur={() => journeyStore.setWorkflowFocus(null)}
              >
                a clear job
                <i className="about__handle about__handle--tl" aria-hidden="true" />
                <i className="about__handle about__handle--tr" aria-hidden="true" />
                <i className="about__handle about__handle--bl" aria-hidden="true" />
                <i className="about__handle about__handle--br" aria-hidden="true" />
              </span>
            </h2>

            <p className="about__copy">
              {profile.aboutParagraphs[0]} I am looking for a frontend or UI/UX internship where I
              can ship accessible product work from Figma to production.
            </p>

            <p className="about__school">
              Cebu Institute of Technology - University, Cebu City
            </p>
          </div>
        </div>

        <div className="about__right">
          <div className="about__portrait-wrap">
            <div className="about__nametag" aria-hidden="true">
              <span className="about__nametag-dot" />
              <span>Anton - Cebu City</span>
            </div>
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
      </div>
    </section>
  )
}
