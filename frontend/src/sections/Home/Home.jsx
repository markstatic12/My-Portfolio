import { useContext, useEffect, useState } from 'react'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import OvalNote from '../../components/OvalNote/OvalNote'
import { profile } from '../../data/profile'
import { SectionContext } from '../../data/SectionContext'
import './Home.css'

export default function Home({ revealed = true }) {
  const { navigateTo } = useContext(SectionContext)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let raf1 = 0
    let raf2 = 0
    if (!revealed) {
      raf1 = requestAnimationFrame(() => setVisible(false))
      return () => cancelAnimationFrame(raf1)
    }
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setVisible(true))
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [revealed])

  const nameWords = profile.fullName.split(' ')

  return (
    <section
      className={`section-view home${visible ? ' home--revealed' : ''}`}
      id="home"
      aria-labelledby="home-heading"
    >
      <div className="section-view__inner home__grid">
        <div className="home__left">
          <div className="home__row" style={{ '--exit-x': '-14px' }}>
            <div className="section-heading-row home__reveal" style={{ '--reveal-delay': '80ms' }}>
              <span className="section-heading-num" aria-hidden="true">
                01
              </span>
              <HighlighterLabel>Home</HighlighterLabel>
              <OvalNote rotate={-2.5} className="home__oval-note">
                Open to internships
              </OvalNote>
            </div>
          </div>

          <div className="home__row" style={{ '--exit-x': '-24px' }}>
            <p className="home__lockup home__mask">
              <span className="home__mask-inner" style={{ '--reveal-delay': '150ms' }}>
                <strong className="home__lockup-bold">{profile.roleBold}</strong>{' '}
                <em className="home__lockup-italic">{profile.roleItalic}</em>
              </span>
            </p>
          </div>

          <div className="home__row" style={{ '--exit-x': '-36px' }}>
            <h1
              id="home-heading"
              className="home__title"
              aria-label={profile.fullName}
              tabIndex={-1}
            >
              {nameWords.map((word, index) => (
                <span key={`${word}-${index}`} className="home__word-mask" aria-hidden="true">
                  <span className="home__word" style={{ '--word-index': index }}>
                    {word}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          <div className="home__row" style={{ '--exit-x': '-48px' }}>
            <p
              className="home__headline home__reveal home__reveal--quote"
              style={{ '--reveal-delay': '400ms' }}
            >
              &ldquo;Simplicity is the ultimate sophistication.&rdquo;{' '}
              <em className="home__serif-accent">— Leonardo da Vinci</em>
            </p>
          </div>

          <div className="home__row home__actions" style={{ '--exit-x': '-60px' }}>
            <div
              className="home__reveal home__reveal--cta"
              style={{ '--reveal-delay': '520ms' }}
            >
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
        </div>

        <div className="home__right" aria-hidden="true" />
      </div>
    </section>
  )
}
