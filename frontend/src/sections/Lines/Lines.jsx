import { useCallback, useRef } from 'react'
import Typed from '../../components/Words/Typed'
import { frame, pageTop, span } from '../../stage/loop'
import './Lines.css'

// One sentence, typed by the visitor's own scrolling. Scroll back and it is
// deleted again.
export default function Lines({ flat }) {
  const ref = useRef(null)
  const progress = useCallback((count) => {
    const top = pageTop(ref.current)
    const h = ref.current.offsetHeight
    const typed = span(frame.y, top - frame.h * 0.2, top + h - frame.h * 1.6)
    const gone = span(frame.y, top + h - frame.h * 1.22, top + h - frame.h * 1.0)
    return count * typed * (1 - gone)
  }, [])

  return (
    <section className="lines" data-scene="lines" data-nav="" data-type ref={ref}>
      <div className="lines__view">
        <p className="lines__text">
          <Typed keys flat={flat} progress={progress}>
            Every site starts as a wireframe. These keys take it live.
          </Typed>
        </p>
      </div>
    </section>
  )
}
