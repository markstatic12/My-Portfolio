import { useEffect, useRef } from 'react'
import './tactical-map.css'

export default function TacticalMapBackdrop({ dimmed = false, reducedMotion = false }) {
  const shardsRef = useRef(null)

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer) return undefined

    const handleMove = (event) => {
      const el = shardsRef.current
      if (!el) return
      const nx = (event.clientX / window.innerWidth - 0.5) * 2
      const ny = (event.clientY / window.innerHeight - 0.5) * 2
      el.style.setProperty('--px', `${(nx * 12).toFixed(1)}px`)
      el.style.setProperty('--py', `${(ny * 12).toFixed(1)}px`)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [reducedMotion])

  return (
    <div
      className={`tactical-map${dimmed ? ' tactical-map--dimmed' : ''}`}
      aria-hidden="true"
    >
      <svg
        className="tactical-map__svg"
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <pattern id="map-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0v48" stroke="rgba(236,232,225,0.09)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1200" height="720" fill="url(#map-grid)" />
        <g stroke="rgba(236,232,225,0.22)" strokeWidth="1.2">
          <polygon points="140,120 340,120 380,210 280,260 140,260" />
          <polygon points="460,110 740,110 740,220 620,250 490,220" />
          <polygon points="840,140 1050,140 1050,310 900,310 840,230" />
          <polygon points="180,360 360,330 410,490 220,540" />
          <polygon points="500,310 700,310 720,440 590,480 480,420" />
          <polygon points="800,380 1020,360 1020,560 830,560" />
          <polyline points="380,210 460,210 460,310" strokeDasharray="5 5" />
          <polyline points="740,220 840,220 840,380" strokeDasharray="5 5" />
        </g>
        <g fill="rgba(236,232,225,0.45)" fontFamily="monospace" fontSize="12">
          <text x="220" y="195">SEC-01</text>
          <text x="580" y="395">CORE</text>
          <text x="910" y="230">SEC-02</text>
        </g>
      </svg>

      <div className="tactical-map__streaks" />
      <div ref={shardsRef} className="tactical-map__shards">
        <div className="tactical-map__shard tactical-map__shard--one" />
        <div className="tactical-map__shard tactical-map__shard--two" />
        <div className="tactical-map__shard tactical-map__shard--three" />
      </div>
      <div className="tactical-map__floor" />
      <div className="tactical-map__vignette" />
    </div>
  )
}
