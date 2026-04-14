'use client'
import './style.css'

interface AuroraBadgeProps {
  label?: string
  icon?: string
  speed?: number
}

export function AuroraBadge({ label = 'New', icon = '✦', speed = 5 }: AuroraBadgeProps) {
  return (
    <span
      className="aurora-badge"
      style={{ '--aurora-speed': `${speed}s` } as React.CSSProperties}
    >
      {icon && <span>{icon}</span>}
      {label}
    </span>
  )
}

export default AuroraBadge
