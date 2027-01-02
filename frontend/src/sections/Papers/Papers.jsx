import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import Typed from '../../components/Words/Typed'
import { certificates } from '../../data/certificatesContent'
import { frame, jump, letGo, onFrame, pageTop } from '../../stage/loop'
import './Papers.css'

const real = certificates.filter((c) => !c.placeholder)

// The certificates rise from behind the keyboard, turning to face you.
export default function Papers({ flat }) {
  const ref = useRef(null)

  useEffect(() => {
    if (flat) return undefined
    const items = [...ref.current.querySelectorAll('li')]
    return onFrame(() => {
      const u = (frame.y - pageTop(ref.current)) / frame.h
      const end = ref.current.offsetHeight / frame.h - 1
      const phone = frame.w < 800
      const near = u > -0.2 && u < end + 0.05
      ref.current.classList.toggle('is-near', near)
      ref.current.querySelector('[data-type]').classList.toggle('is-on', near)
      items.forEach((el, i) => {
        const each = (end + 0.2) / items.length
        const on = phone ? near && u > (i ? each * i - 0.05 : -0.1) && u < (i === items.length - 1 ? end + 0.1 : each * (i + 1) - 0.2) : near && u > 0.08 + i * 0.16
        if (!on && el.classList.contains('is-on')) letGo(el)
        el.classList.toggle('is-on', on)
      })
    })
  }, [flat])

  const bring = (i) => {
    if (flat || ref.current.querySelectorAll('li')[i].classList.contains('is-on')) return
    const end = ref.current.offsetHeight / window.innerHeight - 1
    const u = window.innerWidth < 800 ? ((end + 0.2) / real.length) * (i + 0.4) : 0.9
    jump(pageTop(ref.current) + u * window.innerHeight)
  }

  return (
    <section className="papers" id="certificates" data-scene="certificates" data-land="0.8" data-land-narrow="0.35" data-nav="certificates" ref={ref} aria-labelledby="papers-heading">
      <div className="papers__view">
        <h2 className="papers__heading" data-type id="papers-heading">
          <Typed keys flat={flat} speed={20}>
            Certified by AWS Academy
          </Typed>
        </h2>
        <ul>
          {real.map((c, i) => {
            const name = c.title.split(' — ')[1]
            const [date, hours] = c.year.split(' · ')
            return (
              <li key={c.id} onFocus={() => bring(i)}>
                <a className="follow" href={c.link} target="_blank" rel="noreferrer">
                  {flat && <img src={c.image} alt="" width="1600" height="1236" loading="lazy" />}
                  <span className="papers__name">
                    {name}
                    <ArrowUpRight size={20} aria-hidden="true" />
                  </span>
                  <span className="papers__meta">
                    {date}, {hours.replace('hrs', 'hours')}
                    <span className="sr-only">. Opens on Credly</span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
