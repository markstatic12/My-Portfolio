import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// The real screens in one row. Two arrow keycaps move it one screen at a time,
// and so do the arrow keys on a real keyboard while the row is in view.
export default function Screens({ title, screens }) {
  const row = useRef(null)
  const aim = useRef(null)
  const still = useRef(0)
  const [at, setAt] = useState({ shown: 1, start: true, end: false })
  const [down, setDown] = useState(0)

  const measure = () => {
    const r = row.current
    if (!r) return
    const x = r.scrollLeft
    const first = r.children[0].offsetLeft
    const start = x < 4
    const end = x > r.scrollWidth - r.clientWidth - 4
    const passed = [...r.children].filter((li) => li.offsetLeft - first < x + li.offsetWidth / 2).length
    const shown = end ? r.children.length : Math.max(1, passed)
    setAt((old) => (old.shown === shown && old.start === start && old.end === end ? old : { shown, start, end }))
  }

  const move = (dir) => {
    const r = row.current
    const most = r.scrollWidth - r.clientWidth
    const first = r.children[0].offsetLeft
    const stops = [...r.children].map((li) => Math.min(li.offsetLeft - first, most))
    // Quick presses add up: count from where the row is heading.
    const x = aim.current ?? r.scrollLeft
    const to = dir > 0 ? stops.find((s) => s > x + 4) : stops.findLast((s) => s < x - 4)
    if (to === undefined) return
    aim.current = to
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    r.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' })
  }

  const onScroll = () => {
    measure()
    clearTimeout(still.current)
    still.current = setTimeout(() => {
      aim.current = null
    }, 140)
  }

  useEffect(() => {
    const press = (e) => {
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
      // On the video these keys skip through the pitch.
      if (!dir || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.tagName === 'VIDEO') return
      const box = row.current.getBoundingClientRect()
      if (box.bottom < 80 || box.top > innerHeight - 80) return
      e.preventDefault()
      setDown(dir)
      move(dir)
    }
    const lift = () => setDown(0)
    const size = new ResizeObserver(measure)
    size.observe(row.current)
    addEventListener('keydown', press)
    addEventListener('keyup', lift)
    addEventListener('blur', lift)
    return () => {
      size.disconnect()
      clearTimeout(still.current)
      removeEventListener('keydown', press)
      removeEventListener('keyup', lift)
      removeEventListener('blur', lift)
    }
  }, [])

  const arrow = (dir, label, Icon, isOver) => (
    <button
      type="button"
      className={`button button--light case__arrow${down === dir ? ' is-down' : ''}`}
      aria-label={label}
      aria-disabled={isOver}
      onClick={() => move(dir)}
    >
      <Icon size={22} aria-hidden="true" />
    </button>
  )

  return (
    <section className="case__show" aria-label={`${title} screens`}>
      <div className="case__bar">
        <h3>The screens</h3>
        {!(at.start && at.end) && (
          <>
            <p aria-live="polite">
              {at.shown} of {screens.length}
            </p>
            {arrow(-1, 'Previous screen', ArrowLeft, at.start)}
            {arrow(1, 'Next screen', ArrowRight, at.end)}
          </>
        )}
      </div>
      <ul className="case__screens" ref={row} onScroll={onScroll}>
        {screens.map((s) => (
          <li key={s.src} className={s.kind === 'mobile screen' ? 'is-phone' : undefined}>
            <figure>
              <img src={s.src} alt={s.alt} loading="lazy" decoding="async" />
              <figcaption>{s.label}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
