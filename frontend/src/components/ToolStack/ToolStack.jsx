import './ToolStack.css'

export default function ToolStack({ tools = [] }) {
  return (
    <div className="tool-stack">
      <div className="tool-stack__annotation" aria-hidden="true">
        <span className="tool-stack__script">Softwares</span>
        <svg className="tool-stack__arrow" width="44" height="28" viewBox="0 0 44 28" fill="none">
          <path
            d="M42 4C26 3 14 10 6 24M6 24L4 16M6 24L14 21"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <ul className="tool-stack__list" aria-label="Primary tools">
        {tools.map((tool) => (
          <li key={tool.id} className="tool-stack__tile" title={tool.name}>
            <span
              className="tool-stack__dot"
              style={{ backgroundColor: tool.color }}
              aria-hidden="true"
            />
            <span className="tool-stack__short">{tool.short}</span>
            <span className="sr-only">{tool.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
