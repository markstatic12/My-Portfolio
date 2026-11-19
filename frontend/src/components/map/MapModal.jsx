import { useCallback, useEffect, useMemo, useRef } from 'react'
import { X } from 'lucide-react'
import { aboutStory } from '../../data/aboutContent'
import { agentProfile } from '../../data/agentContent'
import { contractGoals } from '../../data/goalsContent'
import { projectEpisodes } from '../../data/projectsContent'
import { skillGroups } from '../../data/skillsContent'
import EpisodePage from '../projects/EpisodePage'
import '../projects/projects.css'
import './map-modal.css'

export default function MapModal({
  modalState,
  activeTool = null,
  onSelectTool,
  onClose,
  onSelectEpisode,
  reducedMotion = false,
}) {
  const dialogRef = useRef(null)
  const bodyRef = useRef(null)
  const closingRef = useRef(false)
  const closeTimerRef = useRef(0)

  const publishedEpisodes = useMemo(
    () => projectEpisodes.filter((ep) => ep.status === 'published'),
    []
  )
  const publishedGoals = useMemo(
    () => contractGoals.filter((g) => g.status === 'published'),
    []
  )
  const publishedTools = useMemo(() => {
    const tools = new Set()
    for (const ep of publishedEpisodes) {
      for (const tech of ep.stack) tools.add(tech)
    }
    return tools
  }, [publishedEpisodes])

  const finishClose = useCallback(() => {
    closingRef.current = false
    const dialog = dialogRef.current
    if (dialog) {
      dialog.classList.remove('map-dialog--closing')
      if (dialog.open) dialog.close()
    }
    document.documentElement.style.overflow = ''
    onClose?.()
  }, [onClose])

  const requestClose = useCallback(() => {
    if (closingRef.current) return
    if (reducedMotion) {
      finishClose()
      return
    }
    closingRef.current = true
    dialogRef.current?.classList.add('map-dialog--closing')
    window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => {
      finishClose()
    }, 200)
  }, [finishClose, reducedMotion])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    if (modalState) {
      window.clearTimeout(closeTimerRef.current)
      closingRef.current = false
      dialog.classList.remove('map-dialog--closing')
      if (!dialog.open) {
        dialog.showModal()
      }
      document.documentElement.style.overflow = 'hidden'
      if (bodyRef.current) {
        bodyRef.current.scrollTop = 0
      }
    } else if (dialog.open) {
      dialog.close()
      document.documentElement.style.overflow = ''
    }

    return () => {
      window.clearTimeout(closeTimerRef.current)
    }
  }, [modalState])

  useEffect(() => {
    return () => {
      document.documentElement.style.overflow = ''
      window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  if (!modalState) {
    return <dialog ref={dialogRef} className="map-dialog" aria-hidden="true" />
  }

  let modalTag = ''
  let modalTitle = ''
  if (modalState.kind === 'about') {
    modalTag = 'Player card'
    modalTitle = 'About'
  } else if (modalState.kind === 'armory') {
    modalTag = 'Loadout'
    modalTitle = 'Armory'
  } else if (modalState.kind === 'contracts') {
    modalTag = 'Contracts'
    modalTitle = 'Active Goals'
  } else if (modalState.kind === 'match') {
    modalTag = 'Match history'
    modalTitle = 'Case Study & Recon'
  }

  const epIndex =
    modalState.kind === 'match'
      ? publishedEpisodes.findIndex((ep) => ep.slug === modalState.episodeSlug)
      : -1
  const activeEpisode = epIndex >= 0 ? publishedEpisodes[epIndex] : null
  const nextEpisode =
    epIndex >= 0 && publishedEpisodes.length > 1
      ? publishedEpisodes[(epIndex + 1) % publishedEpisodes.length]
      : null

  return (
    <dialog
      ref={dialogRef}
      className={`map-dialog${modalState.kind === 'match' ? ' map-dialog--wide' : ''}`}
      aria-labelledby="map-dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          requestClose()
        }
      }}
    >
      <div className="map-dialog__surface">
        <header className="map-dialog__header">
          <div>
            <p className="map-dialog__tag">{modalTag}</p>
            <h2 id="map-dialog-title" className="map-dialog__title">
              {modalTitle}
            </h2>
          </div>
          <button
            type="button"
            className="map-dialog__close"
            onClick={requestClose}
            aria-label="Close details"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div ref={bodyRef} className="map-dialog__body">
          {modalState.kind === 'about' && (
            <div className="map-modal-about">
              <div className="map-modal-about__identity">
                <p className="map-modal-about__name">{agentProfile.name}</p>
                <p className="map-modal-about__role">{agentProfile.roleLine}</p>
                <p className="map-modal-about__loc">
                  {agentProfile.mapName} — {agentProfile.mapSubtitle}
                </p>
              </div>
              <div className="map-modal-about__story">
                {aboutStory.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>
          )}

          {modalState.kind === 'armory' && (
            <div className="map-modal-armory">
              <div className="map-modal-armory__bar" role="status" aria-live="polite">
                {activeTool ? (
                  <>
                    <span>
                      Filtering map matches by <strong>{activeTool}</strong>
                    </span>
                    <button
                      type="button"
                      className="map-modal-armory__reset"
                      onClick={() => onSelectTool?.(null)}
                    >
                      Reset
                    </button>
                  </>
                ) : (
                  <span>Select a highlighted tool to filter Match history cards on the map.</span>
                )}
              </div>

              <div className="map-modal-armory__groups">
                {skillGroups.map((group) => (
                  <section className="map-modal-armory__group" key={group.title}>
                    <h3>{group.title}</h3>
                    <p>{group.description}</p>
                    <div className="map-modal-armory__pills">
                      {group.skills.map((skill) => {
                        const isLinked = publishedTools.has(skill)
                        const isSelected = activeTool === skill
                        if (!isLinked) {
                          return (
                            <span key={skill} className="map-modal-pill map-modal-pill--static">
                              {skill}
                            </span>
                          )
                        }
                        return (
                          <button
                            key={skill}
                            type="button"
                            className={`map-modal-pill map-modal-pill--interactive${
                              isSelected ? ' map-modal-pill--active' : ''
                            }`}
                            aria-pressed={isSelected}
                            onClick={() => onSelectTool?.(isSelected ? null : skill)}
                          >
                            {skill}
                          </button>
                        )
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}

          {modalState.kind === 'match' && activeEpisode && (
            <EpisodePage
              episode={activeEpisode}
              nextEpisode={nextEpisode}
              onBack={requestClose}
              onSelectEpisode={(slug) => onSelectEpisode?.(slug)}
            />
          )}

          {modalState.kind === 'contracts' && (
            <div className="map-modal-contracts">
              {publishedGoals.map((goal) => (
                <article className="map-modal-contract" key={goal.id}>
                  <div className="map-modal-contract__head">
                    <h3>{goal.title}</h3>
                    <span className="map-modal-contract__state">{goal.stateLabel}</span>
                  </div>
                  <p>{goal.detail}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
