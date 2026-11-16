import { useCallback, useEffect, useRef, useState } from 'react'
import { abilitySlots, agentProfile, AUTO_LOCK_MS } from '../../data/agentContent'
import AgentCardStack from './AgentCardStack'
import SkillsDock from './SkillsDock'

const KEY_TO_INDEX = abilitySlots.reduce((acc, slot, idx) => {
  acc[slot.key.toLowerCase()] = idx
  return acc
}, {})

export default function AgentSelectScene({
  onLockIn,
  reducedMotion = false,
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [locked, setLocked] = useState(false)
  const userInteractedRef = useRef(false)

  const handleSelectSkill = useCallback((index, fromUser = false) => {
    if (fromUser) userInteractedRef.current = true
    setActiveIndex(index)
  }, [])

  const triggerLockIn = useCallback(() => {
    if (locked) return
    userInteractedRef.current = true
    setLocked(true)
    onLockIn?.()
  }, [locked, onLockIn])

  // First 4 seconds with no input: highlight C -> Q -> E -> X once, stopping on first input
  useEffect(() => {
    if (reducedMotion || userInteractedRef.current) return undefined
    const timers = abilitySlots.slice(1).map((_, offset) =>
      window.setTimeout(() => {
        if (!userInteractedRef.current) {
          setActiveIndex(offset + 1)
        }
      }, (offset + 1) * 950)
    )
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [reducedMotion])

  // Optional auto lock-in (disabled when AUTO_LOCK_MS === 0)
  useEffect(() => {
    if (!AUTO_LOCK_MS || AUTO_LOCK_MS <= 0) return undefined
    const id = window.setTimeout(() => {
      triggerLockIn()
    }, AUTO_LOCK_MS)
    return () => window.clearTimeout(id)
  }, [triggerLockIn])

  // Q, E, C, X keyboard preview inside overlay with no modifier keys
  useEffect(() => {
    const handleKey = (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      const idx = KEY_TO_INDEX[event.key.toLowerCase()]
      if (idx !== undefined) {
        handleSelectSkill(idx, true)
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [handleSelectSkill])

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

      <SkillsDock
        activeIndex={activeIndex}
        onSelectIndex={handleSelectSkill}
        locked={locked}
      />
    </div>
  )
}
