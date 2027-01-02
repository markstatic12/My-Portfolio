import Typed from '../../components/Words/Typed'
import { useSeen } from '../../components/Words/useSeen'
import { experience } from '../../data/experienceContent'
import { profile } from '../../data/profile'
import './Me.css'

const roles = experience.filter((e) => !e.placeholder)

export default function Me({ flat }) {
  const head = useSeen()
  const text = useSeen()
  const list = useSeen()

  return (
    <section className="me" id="about" data-scene="about" data-nav="about" aria-labelledby="me-heading">
      <div className="me__col">
        <div ref={head} data-type>
          <h2 className="me__heading" id="me-heading">
            <Typed keys flat={flat}>
              Every element has a job
            </Typed>
          </h2>
        </div>
        <div className="me__text" ref={text}>
          {profile.aboutParagraphs.map((p, i) => (
            <p className="follow" key={p} style={{ '--n': i * 2 }}>
              {p}
            </p>
          ))}
        </div>
        <ol className="me__roles" ref={list}>
          {roles.map((r, i) => (
            <li className="follow" key={r.id} style={{ '--n': i * 2 }}>
              <h3>{r.title}</h3>
              <p className="me__org">
                {r.org}, {r.period}
              </p>
              <p>{r.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
