import { ArrowLeft, ArrowRight } from 'lucide-react'
import BlueprintLens from './BlueprintLens'

export default function EpisodePage({ episode, nextEpisode, onBack, onSelectEpisode }) {
  const finalUiLayer = episode.hero.src ? (
    <img
      src={episode.hero.src}
      alt={episode.hero.alt}
      width={1280}
      height={800}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        viewTransitionName: `episode-hero-${episode.id}`,
      }}
    />
  ) : (
    <div
      className="episode-card__placeholder"
      style={{ viewTransitionName: `episode-hero-${episode.id}` }}
    >
      <div>
        <p style={{ margin: 0, fontWeight: 700, color: 'var(--text)' }}>{episode.title}</p>
        <p style={{ margin: '6px 0 0' }}>TODO: Add 16:10 project screenshot</p>
      </div>
    </div>
  )

  return (
    <article className="episode-page" aria-labelledby="episode-case-title">
      <div className="episode-page__topbar">
        <button type="button" className="episode-page__back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>All episodes</span>
        </button>

        {nextEpisode && (
          <button
            type="button"
            className="episode-page__next"
            onClick={() => onSelectEpisode(nextEpisode.slug)}
          >
            <span>Next: {nextEpisode.episodeLabel}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <header className="episode-page__header">
        <p className="episode-page__ep">{episode.episodeLabel}</p>
        <h3 id="episode-case-title" className="episode-page__title">
          {episode.title}
        </h3>
        <p className="episode-page__summary">{episode.summary}</p>

        <dl className="episode-page__meta">
          <div>
            <dt>Role</dt>
            <dd>{episode.role}</dd>
          </div>
          <div>
            <dt>Timeframe &amp; team</dt>
            <dd>
              {episode.timeframe} ({episode.teamSize})
            </dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{episode.stack.join(', ')}</dd>
          </div>
        </dl>
      </header>

      <div className="episode-page__lens">
        <BlueprintLens
          finalLayer={finalUiLayer}
          annotations={episode.annotations}
          label={`Blueprint inspection for ${episode.title}`}
        />
      </div>

      <div className="episode-page__sections">
        <section className="episode-page__block">
          <h4>Problem</h4>
          <p>{episode.problem}</p>
        </section>

        <section className="episode-page__block">
          <h4>Process</h4>
          <ol className="episode-page__process">
            {episode.process.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="episode-page__block">
          <h4>Key decisions</h4>
          <div className="episode-page__decisions">
            {episode.decisions.map((item, index) => (
              <div className="episode-page__decision" key={index}>
                <h5>{item.title}</h5>
                <p>{item.reasoning}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="episode-page__block">
          <h4>Result</h4>
          <p>{episode.outcome}</p>
        </section>

        <section className="episode-page__block">
          <h4>What I would change</h4>
          <p>{episode.reflection}</p>
        </section>
      </div>

      {nextEpisode && (
        <div className="episode-page__footer">
          <button
            type="button"
            className="episode-page__next"
            onClick={() => onSelectEpisode(nextEpisode.slug)}
          >
            <span>Next episode: {nextEpisode.title}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </article>
  )
}
