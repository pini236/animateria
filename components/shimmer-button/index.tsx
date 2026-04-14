'use client'
import './style.css'

interface ShimmerButtonProps {
  label?: string
  speed?: number
  onClick?: () => void
}

export function ShimmerButton({ label = 'Click me', speed = 2.5, onClick }: ShimmerButtonProps) {
  return (
    <button
      className="shimmer-btn"
      style={{ '--shimmer-speed': `${speed}s` } as React.CSSProperties}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

export default ShimmerButton
