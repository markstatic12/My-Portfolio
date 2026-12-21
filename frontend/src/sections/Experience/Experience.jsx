import { ArrowUpRight } from 'lucide-react'
import GlassCard from '../../components/GlassCard/GlassCard'
import HighlighterLabel from '../../components/HighlighterLabel/HighlighterLabel'
import { certificates } from '../../data/certificatesContent'
import { profile } from '../../data/profile'
import './Experience.css'

export default function Experience() {
  return (
    <section
      className="section-view experience"
      id="experience"
      aria-labelledby="experience-heading"
    >
      <div className="section-view__inner">
        <div className="section-heading-row">
          <span className="section-heading-num" aria-hidden="true">
            05
          </span>
          <HighlighterLabel>Experience</HighlighterLabel>
        </div>
        <h2 id="experience-heading" className="section-view__title" tabIndex={-1}>
          Academic track and engineering milestones.
        </h2>

        <div className="experience__grid">
          <GlassCard label="Current track" variant="light">
            <h3 className="experience__item-title">{profile.location}</h3>
            <p className="experience__text">{profile.experienceNote}</p>
          </GlassCard>

          <GlassCard label="Certifications">
            <h3 className="experience__item-title">Verified AWS Academy badges</h3>
            <ul className="experience__certs">
              {certificates
                .filter((cert) => !cert.placeholder)
                .map((cert) => (
                <li key={cert.id} className="experience__cert-item">
                  <div className="experience__cert-info">
                    <span className="experience__cert-title">{cert.title}</span>
                    <span className="experience__cert-meta">
                      {cert.issuer} · {cert.year}
                    </span>
                  </div>
                  {cert.link && (
                    <a
                      className="experience__cert-link"
                      href={cert.link}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View ${cert.title} credential on Credly`}
                    >
                      Credly
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
