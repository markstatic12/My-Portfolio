import { useCallback, useEffect, useRef, useState } from 'react'
import { agentProfile, AUTO_LOCK_MS } from '../../data/agentContent'
import AgentCardStack from './AgentCardStack'

export default function AgentSelectScene({
  onLockIn,
  reducedMotion = false,
}) {
  const [locked, setLocked] = useState(false)
  const userInteractedRef = useRef(false)

  const triggerLockIn = useCallback(() => {
    if (locked) return
    userInteractedRef.current = true
    setLocked(true)
    onLockIn?.()
  }, [locked, onLockIn])

  // Optional auto lock-in (disabled when AUTO_LOCK_MS === 0)
  useEffect(() => {
    if (!AUTO_LOCK_MS || AUTO_LOCK_MS <= 0) return undefined
    const id = window.setTimeout(() => {
      triggerLockIn()
    }, AUTO_LOCK_MS)
    return () => window.clearTimeout(id)
  }, [triggerLockIn])

  return (
    <div className="agent-select-scene">
      <div className="agent-select-scene__header">
        <p className="agent-select-scene__label">{agentProfile.heading}</p>
        <p className="agent-select-scene__map">
          {agentProfile.mapName} — {agentProfile.mapSubtitle}
        </p>
      </div>

      <AgentCardStack
        locked={locked}
        onSelectAgent={triggerLockIn}
        reducedMotion={reducedMotion}
      />
    </div>
  )
}
