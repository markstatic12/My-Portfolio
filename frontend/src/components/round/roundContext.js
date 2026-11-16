import { createContext, useContext, useEffect, useRef } from 'react'

export const RoundContext = createContext({
  activePhase: 'Setup',
  lockedId: null,
  feed: [],
  registerPanel: () => () => {},
  setFocusLock: () => {},
  clockRef: { current: null },
  enabled: true,
})

export function useRound() {
  return useContext(RoundContext)
}

export function useRoundPanel(id, label) {
  const { lockedId, registerPanel, setFocusLock, enabled } = useRound()
  const ref = useRef(null)

  useEffect(() => {
    if (!enabled || !ref.current) return undefined
    return registerPanel(id, label, ref.current)
  }, [enabled, id, label, registerPanel])

  const isLocked = enabled && lockedId === id

  const panelProps = {
    ref,
    onFocusCapture: () => {
      if (enabled) setFocusLock(id)
    },
    onBlurCapture: (event) => {
      if (enabled && !event.currentTarget.contains(event.relatedTarget)) {
        setFocusLock((prev) => (prev === id ? null : prev))
      }
    },
  }

  return { isLocked, panelProps }
}
