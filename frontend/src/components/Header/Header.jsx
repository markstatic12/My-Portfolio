import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { frame } from '../../stage/loop'
import { click, setSound } from '../../stage/sound'
import './Header.css'

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Skills', wide: true },
  { id: 'certificates', label: 'Certificates', wide: true },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

export default function Header({ flat }) {
  const [current, setCurrent] = useState(null)
  const [paused, setPaused] = useState(false)
  const [sound, setSoundOn] = useState(false)

  useEffect(() => {
    const middle = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(e.target.dataset.nav || null)
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    document.querySelectorAll('[data-nav]').forEach((el) => middle.observe(el))
    return () => middle.disconnect()
  }, [flat])

  const toggle = () => {
    frame.paused = !paused
    setPaused(!paused)
  }

  const toggleSound = () => {
    setSound(!sound)
    setSoundOn(!sound)
    click()
  }

  return (
    <header className="header">
      <a className="header__name" href="#home">
        <span className="header__first">Mark Anton </span>Camoro
      </a>
      <nav aria-label="Main">
        <ul className="header__links">
          {LINKS.map((l) => (
            <li key={l.id} className={l.wide ? 'header__wide' : undefined}>
              <a href={`#${l.id}`} aria-current={current === l.id ? 'true' : undefined}>
                {l.label}
              </a>
            </li>
          ))}
          {!flat && (
            <li className="header__sound">
              <button type="button" onClick={toggleSound} aria-label={sound ? 'Turn key sounds off' : 'Turn key sounds on'}>
                {sound ? <Volume2 size={19} aria-hidden="true" /> : <VolumeX size={19} aria-hidden="true" />}
              </button>
            </li>
          )}
          {!flat && (
            <li>
              <button type="button" onClick={toggle} aria-label={paused ? 'Play motion' : 'Pause motion'}>
                {paused ? <Play size={17} fill="currentColor" aria-hidden="true" /> : <Pause size={17} fill="currentColor" aria-hidden="true" />}
              </button>
            </li>
          )}
        </ul>
      </nav>
    </header>
  )
}
