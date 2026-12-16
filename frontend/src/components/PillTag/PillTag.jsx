import { ArrowUpRight } from 'lucide-react'
import './PillTag.css'

export default function PillTag({ label, actionHref, actionLabel, onAction }) {
  return (
    <div className="pill-tag">
      <span className="pill-tag__label">{label}</span>
      {actionHref ? (
        <a className="pill-tag__btn" href={actionHref} aria-label={actionLabel}>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      ) : (
        <button type="button" className="pill-tag__btn" onClick={onAction} aria-label={actionLabel}>
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
