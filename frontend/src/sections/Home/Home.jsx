import GradientASCII from '../../components/GradientASCII'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import OvalNote from '../../components/OvalNote/OvalNote'
import { profile } from '../../data/profile'
import HomeScene from '../../scene3d/HomeScene'
import './Home.css'

export default function Home() {

  return (
    <section
      className="section-view home"
      id="home"
      aria-labelledby="home-heading"
    >
      <GradientASCII
        className="home__ascii-bg"
        aria-hidden="true"
        colors={['#0a0a0a', '#0f1a05', '#2a4707', '#2a4707', '#c8ff00']}
        shape="horizon"
        characters=" =+xX0S8#@"
        cellSize={18}
        density={0.8}
        glyphOpacity={0.6}
        glow={0.1}
        depthOfField={0}
        flicker={0.2}
        softness={0.5}
        scale={1}
        flow={0.8}
        speed={1.8}
        gradientOpacity={0.5}
        grain={0.08}
        variation={0}
        mouseInteraction
        scrambleRadius={0.1}
        clickEffect="wave"
        intro
        lightMode={false}
      />
      <HomeScene
        hands="human"
        tone={0x8d5a3b}
        pose="typing"
        interactive={false}
      />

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
            Frontend systems and UI/UX built from wireframe to{' '}
            <em className="home__serif-accent">Spring Boot API.</em>
          </p>

          <div className="home__actions">
            <a className="home__cta" href="#projects">
              {profile.ctaLabel}
            </a>
          </div>
        </div>

        <div className="home__right">
          <OvalNote rotate={2.5} className="home__scene-note">
            Figma to production
          </OvalNote>
        </div>
      </div>
    </section>
  )
}
