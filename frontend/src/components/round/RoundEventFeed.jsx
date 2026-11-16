import { useRound } from './roundContext'

export default function RoundEventFeed() {
  const { feed, enabled } = useRound()

  if (!enabled || feed.length === 0) return null

  return (
    <div className="round-feed" aria-hidden="true">
      {feed.map((item) => (
        <div key={item.id} className="round-feed__item">
          {item.text}
        </div>
      ))}
    </div>
  )
}
