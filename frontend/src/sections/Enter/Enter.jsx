import { useEffect } from 'react'
import { CornerDownLeft } from 'lucide-react'
import Typed from '../../components/Words/Typed'
import { useSeen } from '../../components/Words/useSeen'
import { profile } from '../../data/profile'
import { bus } from '../../stage/bus'
import { jump } from '../../stage/loop'
import './Enter.css'

const { email, github, facebook, linkedin, availability } = profile.contact
const links = [
  { label: 'GitHub', href: github },
  { label: 'LinkedIn', href: linkedin },
  { label: 'Facebook', href: facebook },
].filter((l) => l.href)

// The last key. Pressing Enter here does what it says.
export default function Enter({ flat }) {
  const ref = useSeen('0px 0px -40% 0px')

  useEffect(() => {
    if (flat) return undefined
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.repeat || document.querySelector('dialog[open]')) return
      const el = document.activeElement
      if (el && el !== document.body && el.id !== 'main') return
      const r = ref.current.getBoundingClientRect()
      if (r.top > window.innerHeight * 0.5 || r.bottom < 0) return
      bus.finale()
      window.setTimeout(() => (window.location.href = `mailto:${email}`), 750)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flat, ref])

  const bring = () => {
    if (!flat && !ref.current.classList.contains('is-on')) jump(document.documentElement.scrollHeight)
  }

  return (
    <section className="enter" id="contact" data-scene="contact" data-land="9" data-nav="contact" aria-labelledby="enter-heading">
      <div className="enter__view" data-type ref={ref} onFocus={bring}>
        <h2 className="enter__heading" id="enter-heading">
          <Typed keys flat={flat} speed={11}>
            {flat ? 'Write to me' : 'Press Enter'}
          </Typed>
        </h2>
        <p className="enter__line follow">{availability}</p>
        <p className="enter__action follow" style={{ '--n': 1 }}>
          <a className="button button--ember" href={`mailto:${email}`} onClick={() => bus.finale()}>
            {email}
            <CornerDownLeft size={19} aria-hidden="true" />
          </a>
        </p>
        <ul className="follow" style={{ '--n': 2 }}>
          {links.map((l) => (
            <li key={l.label}>
              <a className="text-link" href={l.href} target="_blank" rel="noreferrer">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
