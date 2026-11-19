import { useEffect, useRef } from 'react'
import { agentProfile } from '../../data/agentContent'
import MysteryAgentHead from './MysteryAgentHead'

const MYSTERY_SLOTS = [
  { id: 'left-outer', variant: 'hood', pos: 'outer left-outer', delay: '0.08s' },
  { id: 'left-inner', variant: 'visor', pos: 'inner left-inner', delay: '0.24s' },
  { id: 'right-inner', variant: 'cap', pos: 'inner right-inner', delay: '0.24s' },
  { id: 'right-outer', variant: 'headband', pos: 'outer right-outer', delay: '0.08s' },
]

export default function AgentCardStack({
  locked = false,
  onSelectAgent,
  reducedMotion = false,
}) {
  const centerBtnRef = useRef(null)

  useEffect(() => {
    centerBtnRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className={`agent-stack${locked ? ' agent-stack--locked' : ''}`}>
      <span className="sr-only" style={{ position: 'absolute', left: '-9999px' }}>
        Four more agents are not unlocked.
      </span>

      <div className="agent-stack__row">
        {MYSTERY_SLOTS.slice(0, 2).map((card) => (
          <div
            key={card.id}
            className={`mystery-card mystery-card--${card.pos.replace(' ', ' mystery-card--')}`}
            style={reducedMotion ? undefined : { animationDelay: card.delay }}
            aria-hidden="true"
          >
            <div className="mystery-card__outline mystery-card__outline--one" />
            <div className="mystery-card__outline mystery-card__outline--two" />
            <MysteryAgentHead variant={card.variant} />
          </div>
        ))}

        <div className="center-card-wrap">
          <button
            ref={centerBtnRef}
            type="button"
            className={`center-card${locked ? ' center-card--locked' : ''}`}
            style={{ viewTransitionName: locked ? 'agent-portrait-card' : undefined }}
            onClick={(e) => {
              e.stopPropagation()
              onSelectAgent?.()
            }}
            aria-label={`Select ${agentProfile.handle}, ${agentProfile.roleLine}`}
          >
            <span className="center-card__sweep" aria-hidden="true" />
            <div className="center-card__portrait-wrap">
              <img
                src={agentProfile.portraitUrl}
                alt={`Portrait of ${agentProfile.name}`}
                className="center-card__portrait"
                width={256}
                height={224}
              />
              <span className="center-card__glass" aria-hidden="true" />
            </div>
            <div className="center-card__meta">
              <p className="center-card__ready">{agentProfile.readyLabel}</p>
              <p className="center-card__handle">{agentProfile.name}</p>
              <span className="center-card__prompt">
                {locked ? 'Locked in' : agentProfile.promptLabel}
              </span>
            </div>
          </button>
        </div>

        {MYSTERY_SLOTS.slice(2).map((card) => (
          <div
            key={card.id}
            className={`mystery-card mystery-card--${card.pos.replace(' ', ' mystery-card--')}`}
            style={reducedMotion ? undefined : { animationDelay: card.delay }}
            aria-hidden="true"
          >
            <div className="mystery-card__outline mystery-card__outline--one" />
            <div className="mystery-card__outline mystery-card__outline--two" />
            <MysteryAgentHead variant={card.variant} />
          </div>
        ))}
      </div>
    </div>
  )
}
