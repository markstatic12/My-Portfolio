import './GlassCard.css'

export default function GlassCard({
  as = 'div',
  label,
  variant = 'dark',
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const Tag = as
  return (
    <Tag
      className={`glass-card${variant === 'light' ? ' glass-card--light' : ''}${
        interactive ? ' glass-card--interactive' : ''
      }${className ? ` ${className}` : ''}`}
      {...rest}
    >
      {interactive && <span className="glass-card__handle" aria-hidden="true" />}
      {label && <span className="glass-card__label">{label}</span>}
      {children}
    </Tag>
  )
}
