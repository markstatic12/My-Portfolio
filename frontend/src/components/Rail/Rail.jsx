import './Rail.css'

export default function Rail({ label, year, progress = 0 }) {
  const clamped = Math.max(0, Math.min(1, progress))

  return (
    <footer className="rail" aria-label="Portfolio progress">
      <div className="rail__inner">
        <span className="rail__label">{label}</span>
        <span className="rail__track" aria-hidden="true">
          <span
            className="rail__fill"
            style={{ transform: `scaleX(${clamped.toFixed(4)})` }}
          />
        </span>
        <span className="rail__year">{year}</span>
      </div>
    </footer>
  )
}
