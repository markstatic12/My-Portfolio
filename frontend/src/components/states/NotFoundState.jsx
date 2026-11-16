import './not-found.css'

export default function NotFoundState({ onReturnHome }) {
  return (
    <section className="not-found-panel" aria-labelledby="not-found-title">
      <div className="not-found-panel__card">
        <p className="not-found-panel__code">404 // Route not found</p>
        <h1 id="not-found-title" className="not-found-panel__title">
          Off-map location.
        </h1>
        <p className="not-found-panel__copy">
          The page or episode you requested does not exist. Return to the main portfolio or jump
          back to Match history.
        </p>
        <div className="not-found-panel__actions">
          <a
            href="#projects"
            className="not-found-panel__btn"
            onClick={() => onReturnHome?.()}
          >
            Back to work
          </a>
        </div>
      </div>
    </section>
  )
}
