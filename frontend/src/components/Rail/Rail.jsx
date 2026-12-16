import './Rail.css'

export default function Rail({ label, year, onReplayOpening }) {
  return (
    <footer className="rail" aria-label="Portfolio progress">
      <div className="rail__inner">
        <span className="rail__label">{label}</span>
        <span className="rail__track" aria-hidden="true">
          <span className="rail__fill" />
        </span>
        {onReplayOpening && (
          <button type="button" className="rail__replay" onClick={onReplayOpening}>
            Replay opening
          </button>
        )}
        <span className="rail__year">{year}</span>
      </div>
    </footer>
  )
}
