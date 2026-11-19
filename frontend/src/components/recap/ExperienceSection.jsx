import { experienceActs } from '../../data/experienceContent'
import RoundPanel from '../round/RoundPanel'
import './recap.css'

export default function ExperienceSection() {
  const visibleActs = import.meta.env.PROD
    ? experienceActs.filter((act) => act.status === 'published')
    : experienceActs

  return (
    <section className="recap-section" id="experience" aria-labelledby="experience-title">
      <div className="recap-section__inner">
        <div className="recap-section__header">
          <p className="recap-section__label">Act progress</p>
          <h2 id="experience-title">Experience and round progression.</h2>
          <p>
            A chronological track of how my engineering focus evolved from Java game loops to
            frontend systems and full-stack web applications.
          </p>
        </div>

        <ol className="acts-timeline focus-dim-group" aria-label="Experience acts">
          {visibleActs.map((act) => (
            <RoundPanel
              as="li"
              id={`act-${act.id}`}
              label={act.actLabel}
              extra="Locked on: round progression milestone."
              className="act-card focus-dim-item"
              key={act.id}
            >
              <div className="act-card__top">
                <span className="act-card__num">{act.actLabel}</span>
                <span className="act-card__time">{act.timeframe}</span>
              </div>
              {import.meta.env.DEV && act.status === 'draft' && (
                <span className="act-card__draft">Draft</span>
              )}
              <h3 className="act-card__title">{act.title}</h3>
              <p className="act-card__summary">{act.summary}</p>
            </RoundPanel>
          ))}
        </ol>
      </div>
    </section>
  )
}
