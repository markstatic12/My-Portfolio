import './IdentityGlyph.css'

export default function IdentityGlyph() {
  return (
    <span className="identity-glyph" aria-hidden="true">
      <svg className="identity-glyph__svg" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="50" fill="var(--text)" />
        <g stroke="var(--accent-ink)" strokeWidth="4.8" strokeLinecap="round">
          <path d="M27 64C23 54 25 40 34 31C43 22 57 22 66 31C72 37 74 46 72 56" />
          <path d="M34 73C29 63 30 47 38 39C45 32 56 32 63 39C68 44 69 53 66 64" />
          <path d="M41 79C36 69 37 53 43 46C47 42 54 42 58 46C62 51 62 61 57 73" />
          <path d="M48 82C44 73 45 59 49 53C51 50 54 51 55 55C55 62 53 70 50 78" />
          <path d="M22 50C22 33 34 20 50 20C66 20 78 33 78 50" />
          <path d="M64 73C68 68 72 62 74 55" />
        </g>
      </svg>
    </span>
  )
}
