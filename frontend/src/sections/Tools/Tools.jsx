import { useEffect, useRef, useState } from 'react'
import Typed from '../../components/Words/Typed'
import { keys, skillKey } from '../../data/keyboard'
import { work } from '../../data/light'
import { toolGroups } from '../../data/toolsContent'
import { bus } from '../../stage/bus'
import { frame, jump, letGo, onFrame, pageTop } from '../../stage/loop'
import './Tools.css'

const title = Object.fromEntries(work.map((p) => [p.id, p.title]))

// The keycaps change their legends to the tools. Scrolling moves along the
// board a group at a time; pointing at a tool lifts its key.
export default function Tools({ flat }) {
  const ref = useRef(null)
  const [now, setNow] = useState(-1)

  useEffect(() => {
    if (flat) return undefined
    let was = -1
    const groups = [...ref.current.querySelectorAll('.tools__group')]
    return onFrame(() => {
      const top = pageTop(ref.current)
      const part = (ref.current.offsetHeight - frame.h) / toolGroups.length
      const inside = frame.y > top - frame.h * 0.25 && frame.y < top + ref.current.offsetHeight - frame.h * 0.75
      const i = inside ? Math.min(toolGroups.length - 1, Math.max(0, Math.floor((frame.y - top) / part))) : -1
      if (i !== was) {
        letGo(groups[was])
        was = i
        bus.tool = -1
        setNow(i)
      }
    })
  }, [flat])

  const bring = (i) => {
    if (flat || now === i) return
    const part = (ref.current.offsetHeight - window.innerHeight) / toolGroups.length
    jump(pageTop(ref.current) + part * (i + 0.5))
  }

  return (
    <section className={`tools${now >= 0 ? ' is-near' : ''}`} id="skills" data-scene="skills" data-land="0.35" data-nav="skills" ref={ref} aria-labelledby="tools-heading">
      <div className="tools__view">
        <h2 className="tools__heading" id="tools-heading">
          The keys I use
        </h2>
        {toolGroups.map((g, i) => (
          <div data-type className={`tools__group${now === i ? ' is-on' : ''}${now > i ? ' is-past' : ''}`} key={g.id} onFocus={() => bring(i)}>
            <h3>
              <Typed keys flat={flat}>{g.label}</Typed>
            </h3>
            <p className="tools__text follow">{g.text}</p>
            <ul>
              {g.tools.map((t, n) => {
                const key = skillKey(g.id, n)
                return (
                  <li key={t.name} className="follow" style={{ '--n': n * 0.6 }}>
                    <button
                      type="button"
                      tabIndex={flat ? -1 : undefined}
                      onPointerEnter={() => (bus.tool = key)}
                      onPointerLeave={() => (bus.tool = -1)}
                      onFocus={() => (bus.tool = key)}
                      onBlur={() => (bus.tool = -1)}
                      onClick={() => bus.strike(key)}
                    >
                      <span>{t.name}</span>
                      {!flat && <kbd aria-hidden="true">{keys[key].legend}</kbd>}
                      {t.usedIn.length > 0 && (
                        <small>
                          <span className="sr-only">Used in </span>
                          {t.usedIn.map((id) => title[id]).join(', ')}
                        </small>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
