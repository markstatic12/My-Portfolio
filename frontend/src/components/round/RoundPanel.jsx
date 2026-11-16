import { useRoundPanel } from './roundContext'

export default function RoundPanel({
  id,
  label,
  extra,
  className = '',
  as: Tag = 'div',
  children,
}) {
  const { isLocked, panelProps } = useRoundPanel(id, label)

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
