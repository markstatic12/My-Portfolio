import { useEffect, useRef } from 'react'
import Typed from '../../components/Words/Typed'
import { pitchCount, work } from '../../data/light'
import { profile } from '../../data/profile'
import { frame, onFrame, span } from '../../stage/loop'
import './Opening.css'

const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']

// The keyboard types the name: the stage draws it, this says it.
export default function Opening({ flat, entered }) {
  const view = useRef(null)

  // The words step aside before the letters fly past them.
  useEffect(() => {
    if (flat) return undefined
    return onFrame(() => {
      const out = span(frame.y, frame.h * 0.03, frame.h * 0.24)
      view.current.style.opacity = 1 - out
      view.current.style.transform = `translate3d(0, ${out * -40}px, 0)`
    })
  }, [flat])

  return (
    <section className="opening" id="home" data-nav="" aria-labelledby="name">
      <div className={`opening__view${entered ? ' is-on' : ''}`} data-type ref={view}>
        <h1 className="opening__name" id="name">
          {profile.fullName}
        </h1>
        <div className="opening__top">
          <p className="opening__line">
            <Typed keys flat={flat} speed={24} after={62}>
              I take interfaces from wireframe to live site
            </Typed>
          </p>
          <p className="opening__note">
            Frontend developer and UI/UX designer in {profile.city}. {profile.contact.availability}
          </p>
        </div>
        <div className="opening__foot">
          <a className="button" href="#work">
            See {NUMBER[work.length].toLowerCase()} live projects
          </a>
          <p className="opening__hint">
            <span className="opening__type">Type something. It is a real keyboard.</span>
            <span className="opening__tap">Tap the keys. They work.</span>
          </p>
          <p className="opening__count">{NUMBER[pitchCount]} come with a video pitch</p>
        </div>
      </div>
    </section>
  )
}
