import { useEffect, useRef } from 'react'
import { bus } from '../../stage/bus'
import { frame, onFrame } from '../../stage/loop'
import './Words.css'

// Text typed out on the keyboard when its block gets `is-on`, and deleted when
// the block loses it. Every letter keeps its place from the start, so nothing
// moves while it is typed. With `keys`, each letter presses its own 3D key.
// `after` waits for that many letters' time first. Screen readers get the
// sentence whole.
export default function Typed({ children, speed = 17, after = 0, keys = false, flat = false, progress = null }) {
  const ref = useRef(null)

  useEffect(() => {
    if (flat) return undefined
    const host = ref.current.closest('[data-type]')
    const letters = [...ref.current.querySelectorAll('.typed__letter')]
    const wait = after / speed
    let at = 0
    let shown = 0
    let idle = 0
    return onFrame(() => {
      const on = host.classList.contains('is-on')
      const dt = frame.dt || 0.016
      if (progress) at = progress(letters.length)
      else if (frame.paused) at = on ? letters.length : 0
      else if (on) at = Math.min(letters.length, Math.max(at, -wait * speed) + dt * speed)
      else if (at > 0) at = Math.max(0, at - dt * Math.max(50, letters.length * 3.4))
      else at = -wait * speed
      const want = Math.max(0, Math.floor(at))
      idle = want === shown ? idle + dt : 0
      if (want !== shown) {
        const forward = want > shown
        for (let i = Math.min(want, shown); i < Math.max(want, shown); i++) letters[i].classList.toggle('is-typed', forward)
        if (keys && !frame.paused && Math.abs(want - shown) < 5) bus.type(forward ? letters[want - 1].dataset.char : '')
        letters[shown - 1]?.classList.remove('has-caret')
        letters[want - 1]?.classList.add('has-caret')
        shown = want
      }
      // The cursor blinks a few times, then leaves the words alone.
      ref.current.classList.toggle('is-resting', idle > 0.45)
      ref.current.classList.toggle('is-done', frame.paused || idle > 3.6 || (keys === false && idle > 0.3))
    })
  }, [flat, speed, after, keys, progress, children])

  const words = children.split(' ')
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className={`typed${flat ? ' is-flat' : ''}`} aria-hidden="true" ref={ref}>
        {words.map((w, i) => (
          <span key={`${w}${i}`}>
            <span className="typed__word">
              {[...w].map((c, n) => (
                <span className="typed__letter" data-char={c} key={n}>
                  {c}
                </span>
              ))}
            </span>
            {i < words.length - 1 && (
              <span className="typed__letter" data-char=" ">
                {' '}
              </span>
            )}
          </span>
        ))}
      </span>
    </>
  )
}
