import { useMemo } from 'react'
import { projectEpisodes } from '../../data/projectsContent'
import { skillGroups } from '../../data/skillsContent'
import './sections-simple.css'

export default function SkillsSimple({ activeTool = null, onSelectTool }) {
  const publishedTools = useMemo(() => {
    const tools = new Set()
    for (const ep of projectEpisodes) {
      if (ep.status === 'published') {
        for (const tech of ep.stack) tools.add(tech)
      }
    }
    return tools
  }, [])

  return (
    <section className="section-block" id="skills" aria-labelledby="skills-simple-title">
      <div className="section-block__inner">
        <header className="section-block__header">
          <p className="section-block__eyebrow">03 / Armory</p>
          <h2 id="skills-simple-title" className="section-block__title">
            Loadout &amp; Stack
          </h2>
          <p className="section-block__lead">
            Select any highlighted tool to filter Projects below.
          </p>
        </header>

        {activeTool && (
          <div className="simple-filter-bar" role="status" aria-live="polite">
            <span>
              Filtering projects by: <strong>{activeTool}</strong>
            </span>
            <button
              type="button"
              className="simple-filter-bar__reset"
              onClick={() => onSelectTool?.(null)}
            >
              Reset
            </button>
          </div>
        )}

        <div className="simple-grid simple-grid--3">
          {skillGroups.map((group) => (
            <article className="simple-card" key={group.title}>
              <h3 className="simple-card__title">{group.title}</h3>
              <p className="simple-card__desc">{group.description}</p>
              <div className="simple-pills">
                {group.skills.map((skill) => {
                  const isLinked = publishedTools.has(skill)
                  const isActive = activeTool === skill
                  if (!isLinked) {
                    return (
                      <span key={skill} className="simple-pill simple-pill--static">
                        {skill}
                      </span>
                    )
                  }
                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`simple-pill simple-pill--interactive${
                        isActive ? ' simple-pill--active' : ''
                      }`}
                      aria-pressed={isActive}
                      onClick={() => onSelectTool?.(isActive ? null : skill)}
                    >
                      {skill}
                    </button>
                  )
                })}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
