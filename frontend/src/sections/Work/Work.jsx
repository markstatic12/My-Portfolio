import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Typed from '../../components/Words/Typed'
import { work } from '../../data/light'
import { frame, jump, letGo, onFrame, pageTop } from '../../stage/loop'
import { HOLD, starts, total } from '../../stage/timing'
import './Work.css'

const AT = starts(work)
const ALL = total(work)

// The projects on one screen made of keycaps. The stage builds the screen;
// this has the words, in step with it.
export default function Work({ flat, onOpen }) {
  const ref = useRef(null)
  const [now, setNow] = useState(-1)

  useEffect(() => {
    if (flat) return undefined
    let was = -1
    const items = [...ref.current.querySelectorAll('.project')]
    return onFrame(() => {
      const u = (frame.y - pageTop(ref.current)) / frame.h
      let k = -1
      items.forEach((el, i) => {
        const v = u - AT[i]
        const on = v > 0.04 && v < HOLD - 0.02
        el.classList.toggle('is-on', on)
        el.classList.toggle('is-past', v >= HOLD - 0.02)
        if (on) k = i
      })
      if (k !== was) {
        letGo(items[was])
        was = k
        setNow(k)
      }
    })
  }, [flat])

  // Tabbing to a project brings it on stage.
  const bring = (i) => {
    if (flat || now === i) return
    jump(pageTop(ref.current) + (AT[i] + 0.3) * window.innerHeight)
  }

  return (
    <section
      className="work"
      id="work"
      data-scene="work"
      data-land={AT[0] + 0.3}
      data-nav="work"
      ref={ref}
      aria-labelledby="work-heading"
      style={flat ? undefined : { height: `${(ALL + 1) * 100}vh` }}
    >
      <h2 className="sr-only" id="work-heading">
        Work
      </h2>
      {!flat &&
        work.map((p, i) => <span key={p.id} id={p.id} data-focus={`${p.id}-words`} className="work__mark" data-project={AT[i]} style={{ top: `${(AT[i] + 0.3) * 100}vh` }} />)}
      <div className="work__view">
        {work.map((p, i) => (
          <article data-type className="project" key={p.id} id={flat ? p.id : `${p.id}-words`} tabIndex={-1} style={{ '--light': p.light }} aria-labelledby={`${p.id}-title`} onFocus={() => bring(i)}>
            {flat && <img className="project__still" src={p.preview.src} alt={p.preview.alt} width="1280" height="720" loading="lazy" />}
            <h3 className="project__title" id={`${p.id}-title`} style={{ '--len': Math.max(8.4, p.title.length) }}>
              <Typed keys flat={flat} speed={15}>{p.title}</Typed>
            </h3>
            <p className="project__line">
              <Typed flat={flat} speed={52} after={p.title.length * 3.6}>{p.line}</Typed>
            </p>
            <p className="project__role follow">
              {p.role}, <span className="project__when">{p.timeframe}</span>
            </p>
            <div className="project__actions follow" style={{ '--n': 1 }}>
              <button type="button" className="button button--light" onClick={() => onOpen(p.id)} aria-haspopup="dialog">
                {p.pitch ? (
                  <>
                    <Play size={17} fill="currentColor" aria-hidden="true" />
                    Play with sound
                  </>
                ) : (
                  'Read the case'
                )}
                <span className="sr-only">: {p.title}</span>
              </button>
              <a className="text-link" href={p.links.live} target="_blank" rel="noreferrer">
                Visit {p.domain.replace(/^www\./, '')}
              </a>
            </div>
          </article>
        ))}
        {!flat && (
          <nav className={`work__keys${now >= 0 ? ' is-on' : ''}`} aria-label="Projects">
            {work.map((p, i) => (
              <a key={p.id} href={`#${p.id}`} style={{ '--light': p.light }} aria-current={now === i ? 'true' : undefined}>
                <span aria-hidden="true">{p.title[0]}</span>
                <span className="sr-only">{p.title}</span>
              </a>
            ))}
          </nav>
        )}
      </div>
    </section>
  )
}
