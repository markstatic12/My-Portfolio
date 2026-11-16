const technologies = ['React', 'TypeScript', 'Next.js', 'Spring Boot', 'Tailwind CSS']

export default function TechStack() {
  return (
    <div className="tech-stack" aria-label="Core technology stack">
      {technologies.map((technology) => (
        <span className="tech-pill" key={technology}>
          {technology}
        </span>
      ))}
    </div>
  )
}
