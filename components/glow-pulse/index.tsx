'use client'
import './style.css'

interface GlowPulseProps {
  size?: number
  color?: string
  speed?: number
}

export function GlowPulse({ size = 80, color = '#667eea', speed = 2 }: GlowPulseProps) {
  return (
    <div
      className="glow-pulse-el"
      style={{
        width: size,
        height: size,
        '--glow-color': color,
        '--glow-speed': `${speed}s`,
      } as React.CSSProperties}
    />
  )
}

export default GlowPulse
