import { useState } from 'react'
import CaseDialog from './components/CaseDialog/CaseDialog'
import Header from './components/Header/Header'
import Stage from './components/Stage/Stage'
import { work } from './data/light'
import Enter from './sections/Enter/Enter'
import Lines from './sections/Lines/Lines'
import Me from './sections/Me/Me'
import Opening from './sections/Opening/Opening'
import Papers from './sections/Papers/Papers'
import Tools from './sections/Tools/Tools'
import Work from './sections/Work/Work'
import { bus } from './stage/bus'
import { glideTo, landing, prefersStill } from './stage/loop'

const canDraw = () => {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

// One page, one object: a mechanical keyboard. The stage behind the page is a
// single camera move over it, and each section is a stop on the way. Without
// WebGL, or when the visitor asks for less motion, the page is `flat`: the
// same content with plain pictures and no pinned sections.
export default function App() {
  const [flat, setFlat] = useState(() => prefersStill() || !canDraw())
  const [entered, setEntered] = useState(flat)
  const [openId, setOpenId] = useState(null)
  const index = work.findIndex((p) => p.id === openId)
  const next = work[(index + 1) % work.length]

  // Near links glide. Far ones go through the shutters.
  const follow = (e) => {
    const link = e.target.closest('a[href^="#"]')
    if (!link || !bus.travel || e.defaultPrevented || e.metaKey || e.ctrlKey) return
    const el = document.getElementById(link.hash.slice(1))
    if (!el || link.className === 'skip-link') return
    e.preventDefault()
    window.history.pushState(null, '', link.hash)
    // The place itself takes the focus, so Tab carries on from there.
    const place = document.getElementById(el.dataset.focus) ?? el
    if (!place.hasAttribute('tabindex')) place.tabIndex = -1
    const y = landing(el)
    if (Math.abs(y - window.scrollY) < window.innerHeight * 1.2) {
      place.focus({ preventScroll: true })
      glideTo(y)
    } else bus.travel(y, place)
  }

  return (
    <div onClick={follow} className={`page${flat ? ' page--flat' : ''}${entered ? ' is-in' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {!flat && <Stage onEnter={() => setEntered(true)} onFail={() => { setFlat(true); setEntered(true) }} />}
      <Header flat={flat} />
      <main id="main" tabIndex={-1}>
        <Opening flat={flat} entered={entered} />
        <Lines flat={flat} />
        <Work flat={flat} onOpen={setOpenId} />
        <Tools flat={flat} />
        <Papers flat={flat} />
        <Me flat={flat} />
        <Enter flat={flat} />
      </main>
      {index >= 0 && (
        <CaseDialog project={work[index]} next={next} onNext={() => setOpenId(next.id)} onClose={() => setOpenId(null)} />
      )}
    </div>
  )
}
