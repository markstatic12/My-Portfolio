import { useEffect, useRef, useState } from 'react'
import { bus } from '../../stage/bus'
import { jump, startGlide } from '../../stage/loop'
import './Stage.css'

const SHUT = 420

// Holds the canvas and the two shutters in front of it. A line of light waits
// between them while the stage loads, then they part. Links to far places
// close them again, so the page never races past everything on the way.
export default function Stage({ onEnter, onFail }) {
  const ref = useRef(null)
  const [shutters, setShutters] = useState('wait')
  const calls = useRef({ onEnter, onFail })

  useEffect(() => {
    let stage = null
    let gone = false
    const timers = []
    const later = (job, ms) => timers.push(window.setTimeout(job, ms))
    // Never leave a visitor in the dark: give up and show the plain page.
    const late = window.setTimeout(() => calls.current.onFail(), 15000)
    const stopGlide = startGlide()
    import('../../stage/stage')
      .then((m) => m.createStage(ref.current))
      .then(async (made) => {
        if (gone) return made?.dispose()
        if (!made) throw new Error('No WebGL')
        stage = made
        window.clearTimeout(late)
        // A first frame behind the shutters compiles everything.
        await stage.warm()
        if (gone) return undefined
        setShutters('open')
        stage.enter()
        calls.current.onEnter()
        bus.travel = (y, place) => {
          setShutters('shut')
          later(() => {
            jump(y)
            place.focus({ preventScroll: true })
            later(() => setShutters('open'), 260)
          }, SHUT)
        }
        return undefined
      })
      .catch((error) => {
        if (import.meta.env.DEV) console.error(error)
        window.clearTimeout(late)
        if (!gone) calls.current.onFail()
      })
    return () => {
      gone = true
      bus.travel = null
      window.clearTimeout(late)
      timers.forEach((t) => window.clearTimeout(t))
      stopGlide()
      stage?.dispose()
    }
  }, [])

  return (
    <>
      <canvas className="stage" ref={ref} aria-hidden="true" />
      <div className={`shutters is-${shutters}`}>
        {shutters === 'wait' && <span className="sr-only" role="status">Loading</span>}
      </div>
    </>
  )
}
