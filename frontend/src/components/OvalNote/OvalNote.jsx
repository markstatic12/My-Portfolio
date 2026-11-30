import './OvalNote.css'

export default function OvalNote({ children, rotate = -2.5, className = '' }) {
  return (
    <span
      className={`oval-note${className ? ` ${className}` : ''}`}
      style={{ '--oval-rotate': `${rotate}deg` }}
    >
      {children}
    </span>
  )
}
