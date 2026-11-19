import { useMemo } from 'react'
import { projectEpisodes } from '../../data/projectsContent'
import { skillGroups } from '../../data/skillsContent'
import RoundPanel from '../round/RoundPanel'
import './skills.css'

export default function SkillsSection({ activeTool = null, onSelectTool }) {
  const publishedTools = useMemo(() => {
    const tools = new Set()
    for (const ep of projectEpisodes) {
      if (ep.status === 'published') {
        for (const tech of ep.stack) {
          tools.add(tech)
        }
      }
    }
    return tools
  }, [])

  const handleToggleTool = (tool) => {
    if (!onSelectTool) return
    onSelectTool(activeTool === tool ? null : tool)
  }

  return (
    <section className="skills-section" id="skills" aria-labelledby="skills-title">
      <div className="skills-section__inner">
        <div className="skills-section__header">
          <p className="skills-section__label">Armory</p>
          <h2 id="skills-title">Loadout by purpose.</h2>
          <p>
            Select any tool linked to a published episode to filter Projects below. Tools without a
            published episode yet stay visible as part of the stack.
          </p>
        </div>

        <div className="skills-loadout-status" role="status" aria-live="polite">
          {activeTool ? (
            <>
              <span>
                Active loadout filter: <strong>{activeTool}</strong>
              </span>
              <button
                type="button"
                className="skills-loadout-reset"
                onClick={() => onSelectTool?.(null)}
              >
                Reset filter
              </button>
            </>
          ) : (
            <span>Showing all episodes. Select a highlighted tool to filter Projects.</span>
          )}
        </div>

        <div className="skills-grid focus-dim-group" aria-label="Loadout skill groups">
          {skillGroups.map((group) => {
            const hasActiveTool = activeTool ? group.skills.includes(activeTool) : false
            return (
              <RoundPanel
                as="article"
                id={`armory-${group.title.toLowerCase()}`}
                label={`Armory: ${group.title}`}
                extra="Locked on: select a highlighted tool to filter Match history."
                className={`skill-card focus-dim-item${hasActiveTool ? ' skill-card--active' : ''}`}
                key={group.title}
              >
                <div className="skill-card__head">
                  <h3>{group.title}</h3>
                </div>
                <p>{group.description}</p>

                <div className="skill-card__chips" role="group" aria-label={`${group.title} tools`}>
                  {group.skills.map((skill) => {
                    const isPublished = publishedTools.has(skill)
                    const isSelected = activeTool === skill

                    if (isPublished) {
                      return (
                        <button
                          key={skill}
                          type="button"
                          className={`loadout-tool loadout-tool--interactive${
                            isSelected ? ' loadout-tool--selected' : ''
                          }`}
                          aria-pressed={isSelected}
                          onClick={() => handleToggleTool(skill)}
                        >
                          <span>{skill}</span>
                        </button>
                      )
                    }

                    return (
                      <span
                        key={skill}
                        className="loadout-tool loadout-tool--inactive"
                        aria-disabled="true"
                        title="No published episode yet"
                      >
                        <span>{skill}</span>
                        <span className="loadout-tool__note">No published episode yet</span>
                      </span>
                    )
                  })}
                </div>
              </RoundPanel>
            )
          })}
        </div>
      </div>
    </section>
  )
}
