import './HighlighterLabel.css'

export default function HighlighterLabel({ children, className = '' }) {
  return (
    <span className={`highlighter-label${className ? ` ${className}` : ''}`}>
      {children}
    </span>
  )
}
