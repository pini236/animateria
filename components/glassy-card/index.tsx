'use client'
import './style.css'

interface GlassyCardProps {
  title?: string
  body?: string
  width?: number
}

export function GlassyCard({
  title = 'Glassy Card',
  body = 'A frosted glass surface that floats above its background. Works best on gradient or image backgrounds.',
  width = 300,
}: GlassyCardProps) {
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        padding: 32,
        borderRadius: 28,
      }}
    >
      <div className="glassy-card" style={{ width }}>
        <p className="glassy-card-title">{title}</p>
        <p className="glassy-card-body">{body}</p>
      </div>
    </div>
  )
}

export default GlassyCard
