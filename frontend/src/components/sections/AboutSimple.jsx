import { aboutStory } from '../../data/aboutContent'
import { agentProfile } from '../../data/agentContent'
import './about-simple.css'

const STORY_LABELS = ['01 // Approach', '02 // Craft', '03 // Focus']

export default function AboutSimple() {
  return (
    <section className="section-block" id="about" aria-labelledby="about-simple-title">
      <div className="section-block__inner">
        <header className="section-block__header">
          <p className="section-block__eyebrow">02 / About</p>
          <h2 id="about-simple-title" className="section-block__title">
            Who I Am
          </h2>
        </header>

        <div className="about-simple__grid">
          <figure className="about-simple__card">
            <div className="about-simple__media">
              <img
                className="about-simple__img"
                src={agentProfile.portraitUrl}
                alt={`Portrait of ${agentProfile.name}`}
                width={1538}
                height={2047}
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <figcaption className="about-simple__caption">
              <p className="about-simple__name">{agentProfile.name}</p>
              <p className="about-simple__loc">
                {agentProfile.mapName} — {agentProfile.mapSubtitle}
              </p>
            </figcaption>
          </figure>

          <div className="about-simple__panels">
            {aboutStory.map((paragraph, index) => (
              <article className="about-simple__panel" key={STORY_LABELS[index] ?? index}>
                <p className="about-simple__panel-tag">{STORY_LABELS[index] ?? `0${index + 1}`}</p>
                <p className="about-simple__panel-text">{paragraph}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
