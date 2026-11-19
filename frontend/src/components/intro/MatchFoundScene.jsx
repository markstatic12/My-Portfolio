import { agentProfile } from '../../data/agentContent'

export default function MatchFoundScene({ exiting = false }) {
  return (
    <div
      className={`match-flow__match-found${
        exiting ? ' match-flow__match-found--exiting' : ''
      }`}
    >
      <div className="match-flow__map-badge">
        <span className="match-flow__map-name">{agentProfile.mapName}</span>
        <span className="match-flow__map-sub">{agentProfile.mapSubtitle}</span>
      </div>
      <h2 className="match-flow__match-title">Match Found</h2>
      <p className="match-flow__match-sub">
        Loading profile select. Press Escape or Skip to enter immediately.
      </p>
    </div>
  )
}
