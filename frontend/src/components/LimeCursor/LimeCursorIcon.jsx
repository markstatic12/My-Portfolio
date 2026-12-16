import { CURSOR_PATH } from './limeCursor.js';

export default function LimeCursorIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d={CURSOR_PATH}
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d={CURSOR_PATH}
        fill="var(--accent)"
        stroke="var(--accent-ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
