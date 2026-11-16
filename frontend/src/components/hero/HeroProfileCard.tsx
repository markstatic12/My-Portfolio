import ProfileCard from '../ui/ProfileCard'

export default function HeroProfileCard() {
  return (
    <div className="hero-profile-card-shell">
      <ProfileCard
        name="Mark Anton Ledesma Camoro"
        title="Frontend Developer & UI/UX Enthusiast"
        avatarUrl="/images/me-in-black.jpg"
        showUserInfo={true}
        enableTilt={true}
        enableMobileTilt={false}
        behindGlowEnabled={true}
        behindGlowColor="rgba(139, 92, 246, 0.32)"
        behindGlowSize="40%"
        innerGradient="linear-gradient(145deg, rgba(139,92,246,0.18) 0%, rgba(18,18,24,0.96) 50%, rgba(0,0,0,0.98) 100%)"
      />
    </div>
  )
}
