import { useRound } from './roundContext'

export default function RoundHud() {
  const { activePhase, clockRef, enabled } = useRound()

  if (!enabled) return null

  return (
    <>
      <div className="round-progress" aria-hidden="true" />
      <div className="round-hud" aria-hidden="true">
        <span ref={clockRef} className="round-hud__clock">
          1:40
        </span>
        <span className="round-hud__divider" />
        <span className="round-hud__phase">{activePhase}</span>
      </div>
    </>
  )
}
