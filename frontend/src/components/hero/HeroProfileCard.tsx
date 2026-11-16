import ProfileCard from '../ui/ProfileCard'

export default function HeroProfileCard() {
  return (
    <div
      className="hero-profile-card-shell"
      style={{ viewTransitionName: 'agent-portrait-card' }}
    >
      <ProfileCard
        name="Mark Anton Ledesma Camoro"
        title="Frontend Developer & UI/UX Designer"
        avatarUrl="/images/me-in-black.jpg"
        showUserInfo={true}
        enableTilt={true}
        enableMobileTilt={false}
        behindGlowEnabled={false}
        innerGradient="linear-gradient(160deg, rgba(255, 70, 85, 0.12) 0%, rgba(23, 33, 43, 0.96) 52%, rgba(15, 25, 35, 0.98) 100%)"
      />
    </div>
  )
}
