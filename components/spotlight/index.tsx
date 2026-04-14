'use client'
import { useRef, useCallback } from 'react'
import './style.css'

interface SpotlightProps {
  width?: number
  height?: number
  beamSize?: number
  color?: string
  label?: string
}

export function Spotlight({
  width = 360,
  height = 240,
  beamSize = 280,
  color = 'rgba(102, 126, 234, 0.18)',
  label = 'Move cursor over me',
}: SpotlightProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = containerRef.current!.getBoundingClientRect()
      const x = e.clientX - rect.left - beamSize / 2
      const y = e.clientY - rect.top - beamSize / 2
      beamRef.current!.style.transform = `translate(${x}px, ${y}px)`
    },
    [beamSize]
  )

  return (
    <div
      ref={containerRef}
      className="spotlight-container"
      style={{ width, height }}
      onMouseMove={onMouseMove}
    >
      <div
        ref={beamRef}
        className="spotlight-beam"
        style={{
          width: beamSize,
          height: beamSize,
          background: `radial-gradient(circle, ${color}, transparent 70%)`,
        }}
      />
      <div className="spotlight-content">{label}</div>
    </div>
  )
}

export default Spotlight
