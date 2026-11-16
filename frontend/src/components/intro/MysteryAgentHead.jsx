export default function MysteryAgentHead({ variant = 'hood' }) {
  return (
    <div className="mystery-head" aria-hidden="true">
      <svg className="mystery-head__svg" width="52" height="52" viewBox="0 0 56 56" fill="none">
        {variant === 'hood' && (
          <>
            <path
              d="M14 44c1-11 6-17 14-17s13 6 14 17"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="M18 28c0-9 4.5-15 10-15s10 6 10 15c-3 3-17 3-20 0Z"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </>
        )}
        {variant === 'visor' && (
          <>
            <circle cx="28" cy="21" r="9.5" stroke="currentColor" strokeWidth="1.7" />
            <rect x="20" y="18" width="16" height="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13 45c2-9 7-13 15-13s13 4 15 13" stroke="currentColor" strokeWidth="1.7" />
          </>
        )}
        {variant === 'cap' && (
          <>
            <path d="M19 20c0-5 4-9 9-9s9 4 9 9" stroke="currentColor" strokeWidth="1.7" />
            <path d="M17 20h23" stroke="currentColor" strokeWidth="1.7" />
            <path d="M20 21a8 8 0 0 0 16 0" stroke="currentColor" strokeWidth="1.7" />
            <path d="M14 45c1.5-9 6.5-13 14-13s12.5 4 14 13" stroke="currentColor" strokeWidth="1.7" />
          </>
        )}
        {variant === 'headband' && (
          <>
            <circle cx="28" cy="21" r="9" stroke="currentColor" strokeWidth="1.7" />
            <path d="M19 18h18l3-3" stroke="currentColor" strokeWidth="1.7" />
            <path d="M14 45c1.5-9 6.5-13 14-13s12.5 4 14 13" stroke="currentColor" strokeWidth="1.7" />
          </>
        )}
      </svg>
      <span className="mystery-head__q">?</span>
    </div>
  )
}
