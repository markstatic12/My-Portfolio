import { useEffect, useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import IdentityGlyph from '../../components/IdentityGlyph/IdentityGlyph'
import PillTag from '../../components/PillTag/PillTag'
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame'
import { profile } from '../../data/profile'
import './Cover.css'

export default function Cover({ onEnter }) {
  const triggeredRef = useRef(false)
  const touchStartYRef = useRef(null)

  useEffect(() => {
    if (!onEnter) return undefined

    const triggerEnter = () => {
      if (triggeredRef.current) return
      triggeredRef.current = true
      onEnter()
    }

    const handleWheel = (event) => {
      if (event.deltaY > 18) {
        triggerEnter()
      }
    }

    const handleTouchStart = (event) => {
      touchStartYRef.current = event.touches[0]?.clientY ?? null
    }

    const handleTouchMove = (event) => {
      if (touchStartYRef.current === null) return
      const currentY = event.touches[0]?.clientY ?? touchStartYRef.current
      if (touchStartYRef.current - currentY > 28) {
        triggerEnter()
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: true })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })

    return () => {
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
    }
  }, [onEnter])

  return (
    <section className="cover" id="cover" aria-labelledby="cover-heading">
      <h1 id="cover-heading" className="sr-only">
        {profile.shortName} — {profile.roleBold} {profile.roleItalic}
      </h1>

      <div className="cover__inner">
        <p className="cover__lockup">
          <strong className="cover__lockup-bold">{profile.roleBold}</strong>{' '}
          <em className="cover__lockup-italic">{profile.roleItalic}</em>
        </p>

        <SelectionFrame
          animateEntrance
          showCursor
          onSelect={onEnter}
          ariaLabel="Avzeroo — click the frame to enter"
          className="cover__frame"
        >
          <span className="cover__wordmark" aria-hidden="true">
            <span className="cover__wordmark-text">
              Avzero
              <IdentityGlyph animateEntrance />
            </span>
          </span>
        </SelectionFrame>

        <PillTag
          label={profile.year}
          actionLabel="Enter portfolio"
          onAction={onEnter}
        />

        <p className="cover__hint">
          <ArrowDown size={13} aria-hidden="true" />
          <span>Click the frame to enter</span>
          <ArrowDown size={13} aria-hidden="true" />
        </p>
      </div>
    </section>
  )
}
