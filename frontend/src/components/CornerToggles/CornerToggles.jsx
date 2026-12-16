import { useSectionNav } from '../../data/SectionContext'
import './CornerToggles.css'

export default function CornerToggles({ canPrev, canNext, prevLabel, nextLabel }) {
  const { stepSection } = useSectionNav()

  return (
    <div className="corner-toggles">
      <button
        type="button"
        className="corner-toggles__btn corner-toggles__btn--left"
        onClick={() => stepSection(-1)}
        disabled={!canPrev}
        aria-label={prevLabel ? `Previous section: ${prevLabel}` : 'At first section'}
      >
        <span className="corner-toggles__circle corner-toggles__circle--left" aria-hidden="true" />
      </button>

      <button
        type="button"
        className="corner-toggles__btn corner-toggles__btn--right"
        onClick={() => stepSection(1)}
        disabled={!canNext}
        aria-label={nextLabel ? `Next section: ${nextLabel}` : 'At last section'}
      >
        <span className="corner-toggles__circle corner-toggles__circle--right" aria-hidden="true" />
      </button>
    </div>
  )
}
