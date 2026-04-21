import { KeyboardExplode } from '@/components/keyboard-explode'

// Full-page scroll experience — no gallery chrome
// This is how you embed the component in a real product page
export default function KeyboardExplosePage() {
  return (
    <div style={{ background: '#f5f4f0' }}>
      <KeyboardExplode scrollMultiplier={6} />
    </div>
  )
}
