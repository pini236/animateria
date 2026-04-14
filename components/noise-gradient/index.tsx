'use client'
import './style.css'

interface NoiseGradientProps {
  width?: number
  height?: number
  colors?: [string, string, string, string]
  speed?: number
}

export function NoiseGradient({
  width = 300,
  height = 200,
  colors = ['#ee7752', '#e73c7e', '#23a6d5', '#23d5ab'],
  speed = 8,
}: NoiseGradientProps) {
  return (
    <div
      className="noise-gradient"
      style={{
        width,
        height,
        '--ng-c1': colors[0],
        '--ng-c2': colors[1],
        '--ng-c3': colors[2],
        '--ng-c4': colors[3],
        '--ng-speed': `${speed}s`,
      } as React.CSSProperties}
    />
  )
}

export default NoiseGradient
