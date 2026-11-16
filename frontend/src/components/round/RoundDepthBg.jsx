import { useRound } from './roundContext'

export default function RoundDepthBg() {
  const { enabled } = useRound()

  if (!enabled) return null

  return (
    <div className="round-depth" aria-hidden="true">
      <svg
        className="round-depth__schematic"
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="rgba(236,232,225,0.22)" strokeWidth="1.2">
          <polygon points="140,120 340,120 380,210 280,260 140,260" />
          <polygon points="460,110 740,110 740,220 620,250 490,220" />
          <polygon points="840,140 1050,140 1050,310 900,310 840,230" />
          <polygon points="180,360 360,330 410,490 220,540" />
          <polygon points="500,310 700,310 720,440 590,480 480,420" />
          <polygon points="800,380 1020,360 1020,560 830,560" />
        </g>
      </svg>

      <div className="round-depth__shards">
        <div className="round-depth__shard round-depth__shard--1" />
        <div className="round-depth__shard round-depth__shard--2" />
        <div className="round-depth__shard round-depth__shard--3" />
      </div>

      <div className="round-depth__floor" />
    </div>
  )
}
