import IdentityGlyph from '../../components/IdentityGlyph/IdentityGlyph'
import PillTag from '../../components/PillTag/PillTag'
import SelectionFrame from '../../components/SelectionFrame/SelectionFrame'
import { profile } from '../../data/profile'
import './Cover.css'

export default function Cover({ onOpenProjects }) {
  return (
    <section className="cover" id="cover" aria-labelledby="cover-wordmark">
      <div className="cover__inner">
        <p className="cover__identity">{profile.fullName}</p>

        <p className="cover__lockup">
          <strong className="cover__lockup-bold">{profile.roleBold}</strong>{' '}
          <em className="cover__lockup-italic">{profile.roleItalic}</em>
        </p>

        <SelectionFrame animateEntrance showCursor className="cover__frame">
          <h1 id="cover-wordmark" className="cover__wordmark" aria-label="Portfolio">
            <span className="cover__wordmark-text" aria-hidden="true">
              Portfoli
              <IdentityGlyph initials={profile.initials} animateEntrance />
            </span>
          </h1>
        </SelectionFrame>

        <p className="cover__headline">{profile.headline}</p>

        <div className="cover__actions">
          <a
            className="cover__cta"
            href="#projects"
            onClick={(event) => {
              if (onOpenProjects) {
                event.preventDefault()
                onOpenProjects()
              }
            }}
          >
            {profile.ctaLabel}
          </a>

          <PillTag
            label={profile.year}
            actionHref="#projects"
            actionLabel="Open 2026 projects"
            onAction={onOpenProjects}
          />
        </div>
      </div>
    </section>
  )
}
