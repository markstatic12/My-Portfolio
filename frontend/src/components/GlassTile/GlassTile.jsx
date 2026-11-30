import './GlassTile.css'

function ToolLogo({ id }) {
  if (id === 'figma') {
    return (
      <svg className="glass-tile__logo" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M9 3.5H12V9H9A2.75 2.75 0 0 1 9 3.5ZM12 3.5H15A2.75 2.75 0 0 1 15 9H12V3.5ZM9 9H12V14.5H9A2.75 2.75 0 0 1 9 9ZM9 14.5H12V17.75A2.75 2.75 0 1 1 9 14.5ZM12 11.75A2.75 2.75 0 1 1 17.5 11.75A2.75 2.75 0 1 1 12 11.75Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (id === 'react') {
    return (
      <svg className="glass-tile__logo" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="1.8" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" stroke="currentColor" strokeWidth="1.5" />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.8"
          transform="rotate(60 12 12)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.8"
          transform="rotate(120 12 12)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    )
  }
  if (id === 'ts') {
    return (
      <svg className="glass-tile__logo" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M7.5 10.5H12M9.75 10.5V16.5M16.5 11.4C16 10.8 15.2 10.5 14.4 10.7C13.5 10.9 13.2 11.7 13.6 12.4C14 13 15.7 13.3 16.2 14.1C16.7 14.9 16.2 16.1 15 16.3C14.1 16.5 13.4 16.1 13 15.6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (id === 'vite') {
    return (
      <svg className="glass-tile__logo" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 5.5L12 19.5L20 5.5L12 8.2L4 5.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M12 8.2V14.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg className="glass-tile__logo" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5L19.5 7.8V16.2L12 20.5L4.5 16.2V7.8L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9 12.5L11.2 14.7L15.5 9.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function GlassTile({ id, name, primary = false, size = 'sm', index = 0 }) {
  return (
    <button
      type="button"
      className={`glass-tile glass-tile--${size}${primary ? ' glass-tile--primary' : ''}`}
      style={{ '--tile-index': index }}
      aria-label={name}
    >
      <ToolLogo id={id} />
      <span className="glass-tile__name">{name}</span>
    </button>
  )
}
