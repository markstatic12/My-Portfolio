import BackgroundScene from '../background/BackgroundScene'

export default function TacticalMapBackdrop({ dimmed = false, reducedMotion = false }) {
  return (
    <BackgroundScene
      variant="fixed"
      dimmed={dimmed}
      reducedMotion={reducedMotion}
      interactive={!reducedMotion}
    />
  )
}
