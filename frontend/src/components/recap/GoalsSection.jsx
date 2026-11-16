import { contractGoals } from '../../data/goalsContent'
import RoundPanel from '../round/RoundPanel'
import './recap.css'

export default function GoalsSection() {
  const visibleContracts = import.meta.env.PROD
    ? contractGoals.filter((goal) => goal.status === 'published')
    : contractGoals

  return (
    <section className="recap-section recap-section--alt" id="goals" aria-labelledby="goals-title">
      <div className="recap-section__inner">
        <div className="recap-section__header">
          <p className="recap-section__label">Contracts</p>
          <h2 id="goals-title">Active goals and targets.</h2>
          <p>
            Current objectives for internship readiness, case-study depth, and production frontend
            craft.
          </p>
        </div>

        <div className="contracts-grid focus-dim-group" aria-label="Goal contracts">
          {visibleContracts.map((goal) => (
            <RoundPanel
              as="article"
              id={`contract-${goal.id}`}
              label={goal.title}
              extra="Locked on: active contract target."
              className="contract-card focus-dim-item"
              key={goal.id}
            >
              <div className="contract-card__head">
                <h3 className="contract-card__title">{goal.title}</h3>
                <span className="contract-card__badge">{goal.stateLabel}</span>
              </div>
              <p className="contract-card__detail">{goal.detail}</p>
            </RoundPanel>
          ))}
        </div>
      </div>
    </section>
  )
}
