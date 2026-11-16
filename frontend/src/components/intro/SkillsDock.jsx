import { Blocks, LayoutGrid, Server, Workflow } from 'lucide-react'
import { abilitySlots } from '../../data/agentContent'

const iconMap = {
  Blocks,
  LayoutGrid,
  Workflow,
  Server,
}

export default function SkillsDock({
  activeIndex = 0,
  onSelectIndex,
  locked = false,
}) {
  const mainAbilities = abilitySlots.filter((s) => s.group === 'Main abilities')
  const ultimateAbilities = abilitySlots.filter((s) => s.group === 'Ultimate')

  const renderColumn = (slot) => {
    const index = abilitySlots.findIndex((s) => s.key === slot.key)
    const Icon = iconMap[slot.icon] ?? LayoutGrid
    const isActive = index === activeIndex

    return (
      <button
        key={slot.key}
        type="button"
        className={`skills-dock__col focus-dim-item${isActive ? ' skills-dock__col--active' : ''}`}
        aria-pressed={isActive}
        onMouseEnter={() => onSelectIndex?.(index, true)}
        onFocus={() => onSelectIndex?.(index, true)}
        onClick={(e) => {
          e.stopPropagation()
          onSelectIndex?.(index, true)
        }}
      >
        <span className="skills-dock__key" aria-hidden="true">
          {slot.key}
        </span>
        <span className="skills-dock__diamond" aria-hidden="true">
          <Icon size={16} />
        </span>
        <p className="skills-dock__name">{slot.name}</p>
        <span className="skills-dock__rule" aria-hidden="true" />
        <p className="skills-dock__desc">{slot.description}</p>
      </button>
    )
  }

  return (
    <div className={`skills-dock${locked ? ' skills-dock--locked' : ''}`}>
      <div className="skills-dock__connector" aria-hidden="true" />

      <div className="skills-dock__groups focus-dim-group">
        <div className="skills-dock__group skills-dock__group--main">
          <p className="skills-dock__group-label">Main abilities</p>
          <div className="skills-dock__row skills-dock__row--main">
            {mainAbilities.map(renderColumn)}
          </div>
        </div>

        <div className="skills-dock__group skills-dock__group--ult">
          <p className="skills-dock__group-label">Ultimate</p>
          <div className="skills-dock__row skills-dock__row--ult">
            {ultimateAbilities.map(renderColumn)}
          </div>
        </div>
      </div>
    </div>
  )
}
