import { useContext } from 'react'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import OvalNote from '../../components/OvalNote/OvalNote'
import { profile } from '../../data/profile'
import { SectionContext } from '../../data/SectionContext'
import './Home.css'

export default function Home() {
  const { navigateTo } = useContext(SectionContext)

  return (
    <section
      className="section-view home"
      id="home"
      aria-labelledby="home-heading"
    >
      <div className="section-view__inner home__grid">
        <div className="home__left">
          <div className="section-heading-row">
            <span className="section-heading-num" aria-hidden="true">
              01
            </span>
            <HighlighterLabel>Home</HighlighterLabel>
            <OvalNote rotate={-2.5} className="home__oval-note">
              Open to internships
            </OvalNote>
          </div>

          <p className="home__lockup">
            <strong className="home__lockup-bold">{profile.roleBold}</strong>{' '}
            <em className="home__lockup-italic">{profile.roleItalic}</em>
          </p>

          <h1 id="home-heading" className="home__title" tabIndex={-1}>
            {profile.fullName}
          </h1>

          <p className="home__headline">
            &ldquo;Simplicity is the ultimate sophistication.&rdquo;{' '}
            <em className="home__serif-accent">— Leonardo da Vinci</em>
          </p>

          <div className="home__actions">
            <a
              className="home__cta"
              href="#projects"
              onClick={(event) => {
                event.preventDefault()
                navigateTo('projects')
              }}
            >
              {profile.ctaLabel}
            </a>
          </div>
        </div>

        <div className="home__right" aria-hidden="true" />
      </div>
    </section>
  )
}
