'use client'
import './style.css'

interface BlobMorphProps {
  size?: number
  colorA?: string
  colorB?: string
  speed?: 'slow' | 'normal' | 'fast'
}

const SPEEDS = { slow: '10s', normal: '6s', fast: '3s' }

export function BlobMorph({
  size = 140,
  colorA = '#667eea',
  colorB = '#764ba2',
  speed = 'normal',
}: BlobMorphProps) {
  return (
    <div
      className="blob-morph"
      style={{
        width: size,
        height: size,
        '--blob-color-a': colorA,
        '--blob-color-b': colorB,
        '--blob-speed': SPEEDS[speed],
      } as React.CSSProperties}
    />
  )
}

export default BlobMorph
