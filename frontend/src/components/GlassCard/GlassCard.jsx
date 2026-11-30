import './GlassCard.css'

export default function GlassCard({
  as = 'div',
  label,
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const Tag = as
  return (
    <Tag
      className={`glass-card${interactive ? ' glass-card--interactive' : ''}${
        className ? ` ${className}` : ''
      }`}
      {...rest}
    >
      {interactive && <span className="glass-card__handle" aria-hidden="true" />}
      {label && <span className="glass-card__label">{label}</span>}
      {children}
    </Tag>
  )
}
