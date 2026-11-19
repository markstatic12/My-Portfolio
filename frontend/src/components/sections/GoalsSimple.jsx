import { useMemo } from 'react'
import { contractGoals } from '../../data/goalsContent'
import './sections-simple.css'

export default function GoalsSimple() {
  const publishedGoals = useMemo(
    () => contractGoals.filter((goal) => goal.status === 'published'),
    []
  )

  return (
    <section className="section-block" id="goals" aria-labelledby="goals-simple-title">
      <div className="section-block__inner">
        <header className="section-block__header">
          <p className="section-block__eyebrow">05 / Contracts</p>
          <h2 id="goals-simple-title" className="section-block__title">
            Active Goals
          </h2>
        </header>

        <div className="simple-grid simple-grid--2">
          {publishedGoals.map((goal) => (
            <article className="simple-card" key={goal.id}>
              <div className="simple-goal__head">
                <h3 className="simple-card__title">{goal.title}</h3>
                <span className="simple-goal__state">{goal.stateLabel}</span>
              </div>
              <p className="simple-card__desc">{goal.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
