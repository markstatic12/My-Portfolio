import GlassTile from '../GlassTile/GlassTile'
import OvalNote from '../OvalNote/OvalNote'
import './ToolStack.css'

export default function ToolStack({ tools = [] }) {
  return (
    <div className="tool-stack">
      <div className="tool-stack__note">
        <OvalNote rotate={2.5}>Figma to production</OvalNote>
      </div>

      <div className="glass-tile-cascade glass-tile-cascade--sm" role="group" aria-label="Primary tools">
        {tools.map((tool, index) => (
          <GlassTile
            key={tool.id}
            id={tool.id}
            name={tool.name}
            primary={tool.id === 'figma'}
            size="sm"
            index={index}
          />
        ))}
      </div>
    </div>
  )
}
