import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { RoundContext } from './roundContext'

const SECTION_PHASES = [
  { id: 'home', label: 'Setup' },
  { id: 'about', label: 'Approach' },
  { id: 'skills', label: 'Armory' },
  { id: 'projects', label: 'Engagement' },
  { id: 'experience', label: 'Post-plant' },
  { id: 'goals', label: 'Post-plant' },
  { id: 'contact', label: 'Round won' },
]

function formatClock(p) {
  const t = Math.round(100 * (1 - p))
  const mins = Math.floor(t / 60)
  const secs = String(t % 60).padStart(2, '0')
  return `${mins}:${secs}`
}

export function RoundProvider({ enabled = true, children }) {
  const [activePhase, setActivePhase] = useState('Setup')
  const [lockedId, setLockedId] = useState(null)
  const [focusLockId, setFocusLockId] = useState(null)
  const [feed, setFeed] = useState([])

  const clockRef = useRef(null)
  const panelsRef = useRef(new Map()) // id -> { el, label, top, height }
  const sectionOffsetsRef = useRef([]) // { label, top }
  const pointerRef = useRef({ y: null, time: 0 })
  const activePhaseRef = useRef('Setup')
  const lockedIdRef = useRef(null)
  const focusLockRef = useRef(null)
  const rafPendingRef = useRef(false)
  const feedSeqRef = useRef(0)

  const pushFeed = useCallback((label) => {
    const entryId = ++feedSeqRef.current
    setFeed((prev) => [...prev.slice(-2), { id: entryId, text: `Locked on: ${label}` }])
    window.setTimeout(() => {
      setFeed((prev) => prev.filter((item) => item.id !== entryId))
    }, 3500)
  }, [])

  const recomputeOffsets = useCallback(() => {
    const scrollEl = document.scrollingElement || document.documentElement
    const scrollTop = scrollEl.scrollTop || window.scrollY
    const sections = []
    for (const item of SECTION_PHASES) {
      const el = document.getElementById(item.id)
      if (el) {
        const rect = el.getBoundingClientRect()
        sections.push({ label: item.label, top: rect.top + scrollTop })
      }
    }
    sectionOffsetsRef.current = sections

    for (const entry of panelsRef.current.values()) {
      if (entry.el) {
        const rect = entry.el.getBoundingClientRect()
        entry.top = rect.top + scrollTop
        entry.height = rect.height
      }
    }
  }, [])

  const debugRef = useRef(null)
  const isDebugMode =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('debug') === '1'

  const evaluateFrame = useCallback(() => {
    rafPendingRef.current = false
    if (!enabled) return

    const root = document.documentElement
    const scrollEl = document.scrollingElement || root
    const scrollY = scrollEl.scrollTop || window.scrollY
    const vh = window.innerHeight
    const maxScroll = scrollEl.scrollHeight - vh
    const p = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0

    root.style.setProperty('--p', p.toFixed(4))
    if (clockRef.current) {
      clockRef.current.textContent = formatClock(p)
    }
    if (import.meta.env.DEV && debugRef.current) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const lockedLabel = lockedIdRef.current
        ? panelsRef.current.get(lockedIdRef.current)?.label ?? lockedIdRef.current
        : 'none'
      debugRef.current.textContent = `p=${p.toFixed(3)} | phase=${activePhaseRef.current} | lock=${lockedLabel} | reduced=${reduced} | standard=${!enabled}`
    }

    // Determine active phase from cached section offsets
    const triggerY = scrollY + vh * 0.35
    let nextPhase = 'Setup'
    for (const sec of sectionOffsetsRef.current) {
      if (triggerY >= sec.top) {
        nextPhase = sec.label
      }
    }
    if (nextPhase !== activePhaseRef.current) {
      activePhaseRef.current = nextPhase
      setActivePhase(nextPhase)
    }

    // Lock-on evaluation (focus override takes priority for keyboard users)
    let nextLocked = focusLockRef.current
    if (!nextLocked) {
      const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      const now = performance.now()
      const pointerFresh =
        finePointer &&
        pointerRef.current.y !== null &&
        now - pointerRef.current.time < 3000

      const aimY = pointerFresh ? pointerRef.current.y : vh / 2
      const threshold = vh * 0.22
      let bestId = null
      let bestDist = Infinity

      for (const [id, entry] of panelsRef.current.entries()) {
        const centerViewportY = entry.top - scrollY + entry.height / 2
        const dist = Math.abs(centerViewportY - aimY)
        if (dist < bestDist) {
          bestDist = dist
          bestId = id
        }
      }
      if (bestDist <= threshold) {
        nextLocked = bestId
      }
    }

    if (nextLocked !== lockedIdRef.current) {
      lockedIdRef.current = nextLocked
      setLockedId(nextLocked)
      document.body.classList.toggle('round-locked', Boolean(nextLocked))
      if (nextLocked) {
        const panel = panelsRef.current.get(nextLocked)
        if (panel) pushFeed(panel.label)
      }
    }
  }, [enabled, pushFeed])

  const scheduleFrame = useCallback(() => {
    if (!rafPendingRef.current) {
      rafPendingRef.current = true
      requestAnimationFrame(evaluateFrame)
    }
  }, [evaluateFrame])

  useEffect(() => {
    focusLockRef.current = focusLockId
    scheduleFrame()
  }, [focusLockId, scheduleFrame])

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('round-locked')
      return undefined
    }

    recomputeOffsets()
    scheduleFrame()

    const handleScroll = () => scheduleFrame()
    const handleResize = () => {
      recomputeOffsets()
      scheduleFrame()
    }
    const handlePointerMove = (event) => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        pointerRef.current = { y: event.clientY, time: performance.now() }
        scheduleFrame()
      }
    }

    const ro = new ResizeObserver(() => {
      recomputeOffsets()
      scheduleFrame()
    })
    ro.observe(document.body)

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
      document.body.classList.remove('round-locked')
    }
  }, [enabled, recomputeOffsets, scheduleFrame])

  const registerPanel = useCallback(
    (id, label, el) => {
      if (!el) return () => {}
      const rect = el.getBoundingClientRect()
      panelsRef.current.set(id, {
        el,
        label,
        top: rect.top + window.scrollY,
        height: rect.height,
      })
      scheduleFrame()
      return () => {
        panelsRef.current.delete(id)
      }
    },
    [scheduleFrame]
  )

  const value = useMemo(
    () => ({
      activePhase,
      lockedId,
      feed,
      registerPanel,
      setFocusLock: setFocusLockId,
      clockRef,
      enabled,
    }),
    [activePhase, lockedId, feed, registerPanel, enabled]
  )

  return (
    <RoundContext.Provider value={value}>
      {children}
      {isDebugMode && (
        <div
          ref={debugRef}
          style={{
            position: 'fixed',
            right: '12px',
            bottom: '12px',
            zIndex: 999,
            padding: '6px 10px',
            background: 'rgba(15, 25, 35, 0.94)',
            border: '1px solid #3fd1c4',
            color: '#ece8e1',
            fontFamily: 'monospace',
            fontSize: '12px',
            pointerEvents: 'none',
          }}
        >
          p=0.000 | phase={activePhase} | lock=none
        </div>
      )}
    </RoundContext.Provider>
  )
}
