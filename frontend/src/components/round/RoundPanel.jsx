import { useRound, useRoundPanel } from './roundContext'

export default function RoundPanel({
  id,
  label,
  extra,
  className = '',
  as: Tag = 'div',
  children,
}) {
  const { enabled } = useRound()
  const { isLocked, panelProps } = useRoundPanel(id, label)

  if (!enabled) {
    return <Tag className={className || undefined}>{children}</Tag>
  }

  return (
    <Tag
      {...panelProps}
      className={`round-panel${isLocked ? ' round-panel--locked' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      {children}
      {extra && <div className="round-panel__extra">{extra}</div>}
    </Tag>
  )
}
