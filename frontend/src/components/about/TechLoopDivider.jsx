import LogoLoop from '../ui/LogoLoop'
import './tech-loop-divider.css'

function ReactMark() {
  return (
    <svg className="tech-loop-divider__icon tech-loop-divider__icon--react" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="4.5" fill="currentColor" />
      <ellipse cx="32" cy="32" rx="24" ry="9" fill="none" stroke="currentColor" strokeWidth="3" />
      <ellipse cx="32" cy="32" rx="24" ry="9" fill="none" stroke="currentColor" strokeWidth="3" transform="rotate(60 32 32)" />
      <ellipse cx="32" cy="32" rx="24" ry="9" fill="none" stroke="currentColor" strokeWidth="3" transform="rotate(120 32 32)" />
    </svg>
  )
}

function TypeScriptMark() {
  return (
    <svg className="tech-loop-divider__icon tech-loop-divider__icon--ts" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="currentColor" opacity="0.18" />
      <path d="M12 22h28v7h-10v25h-8V29H12v-7Zm31.5 32c-4.5 0-8-1.2-10.5-3.5l3.5-5.6c1.9 1.5 4.2 2.4 6.8 2.4 2.1 0 3.4-.7 3.4-2 0-1.4-1.3-1.9-4.2-2.8-5.2-1.6-8.1-3.8-8.1-8.1 0-4.9 4.1-8.1 10.1-8.1 3.8 0 6.9.9 9.4 2.8l-3.4 5.5c-1.9-1.1-3.8-1.7-5.8-1.7-1.8 0-2.8.6-2.8 1.7 0 1.2 1.1 1.7 4.1 2.6 5.5 1.7 8.3 4.1 8.3 8.4 0 5.3-4.1 8.4-10.8 8.4Z" fill="currentColor" />
    </svg>
  )
}

function NextMark() {
  return (
    <svg className="tech-loop-divider__icon tech-loop-divider__icon--next" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="currentColor" opacity="0.16" />
      <path d="M18 44V20h7.2l20.6 24h-7.4L24.8 28.1V44H18Zm25.2-24h4.2v24h-4.2V20Z" fill="currentColor" />
    </svg>
  )
}

function TailwindMark() {
  return (
    <svg className="tech-loop-divider__icon tech-loop-divider__icon--tailwind" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M18.8 28.9c3.4-9.2 9.1-13.8 17.2-13.8 4.8 0 8.4 1.8 11 5.3 1.5 2.1 3.2 3.4 5 3.8 1.8.5 3.8-.1 6-1.7-3.4 9.2-9.1 13.8-17.2 13.8-4.8 0-8.4-1.8-11-5.3-1.5-2.1-3.2-3.4-5-3.8-1.8-.5-3.8.1-6 1.7ZM6 41.5c3.4-9.2 9.1-13.8 17.2-13.8 4.8 0 8.4 1.8 11 5.3 1.5 2.1 3.2 3.4 5 3.8 1.8.5 3.8-.1 6-1.7-3.4 9.2-9.1 13.8-17.2 13.8-4.8 0-8.4-1.8-11-5.3-1.5-2.1-3.2-3.4-5-3.8-1.8-.5-3.8.1-6 1.7Z"
        fill="currentColor"
      />
    </svg>
  )
}

function SpringMark() {
  return (
    <svg className="tech-loop-divider__icon tech-loop-divider__icon--spring" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M52.9 10.7c-4.4 1-9.9 1-16.3 0-12.2-1.8-21.3 5-24.2 14.3-2.8 9.1.6 20 11.2 25.7 8.7 4.7 20.3 2.7 26.5-5 5.9-7.3 6.8-18.6 2.8-35Zm-10.3 31c-5 5.2-13.7 5.6-19.1.8-4.7-4.2-5-11.1-.9-15.6 3.7-4.1 10.6-4.7 15.6-1.2-6.2.1-11 2.8-14.3 8 4.9-3.6 10.2-4.6 16-3 2.4.7 4.7.6 6.9-.4-.1 4.4-1.4 8.3-4.2 11.4Z"
        fill="currentColor"
      />
    </svg>
  )
}

function FigmaMark() {
  return (
    <svg className="tech-loop-divider__icon tech-loop-divider__icon--figma" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M22 6h10v19H22a9.5 9.5 0 0 1 0-19Zm10 0h10a9.5 9.5 0 0 1 0 19H32V6Zm0 19h10a9.5 9.5 0 1 1-10 9.5V25Zm-10 0h10v19H22a9.5 9.5 0 0 1 0-19Zm0 19h10v10a9.5 9.5 0 1 1-10-10Z" fill="currentColor" />
    </svg>
  )
}

function LogoTile({ icon, label }) {
  return (
    <span className="tech-loop-divider__mark">
      {icon}
      <span>{label}</span>
    </span>
  )
}

const techLogos = [
  { node: <LogoTile icon={<ReactMark />} label="React" />, title: 'React', href: 'https://react.dev' },
  { node: <LogoTile icon={<TypeScriptMark />} label="TypeScript" />, title: 'TypeScript', href: 'https://www.typescriptlang.org' },
  { node: <LogoTile icon={<NextMark />} label="Next.js" />, title: 'Next.js', href: 'https://nextjs.org' },
  { node: <LogoTile icon={<TailwindMark />} label="Tailwind CSS" />, title: 'Tailwind CSS', href: 'https://tailwindcss.com' },
  { node: <LogoTile icon={<SpringMark />} label="Spring Boot" />, title: 'Spring Boot', href: 'https://spring.io/projects/spring-boot' },
  { node: <LogoTile icon={<FigmaMark />} label="Figma" />, title: 'Figma', href: 'https://figma.com' },
]

export default function TechLoopDivider() {
  return (
    <section className="tech-loop-divider" aria-label="Technology stack divider">
      <div className="tech-loop-divider__edge" />
      <LogoLoop
        logos={techLogos}
        speed={64}
        direction="left"
        logoHeight={36}
        gap={18}
        hoverSpeed={18}
        scaleOnHover
        fadeOut
        fadeOutColor="var(--divider-fade)"
        ariaLabel="Technology stack"
      />
      <div className="tech-loop-divider__edge" />
    </section>
  )
}
