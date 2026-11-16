import { aboutStory } from '../../data/aboutContent'

export default function AboutStory() {
  return (
    <div className="about-story">
      {aboutStory.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  )
}
