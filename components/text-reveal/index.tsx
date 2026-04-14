'use client'
import { useEffect, useState } from 'react'
import './style.css'

interface TextRevealProps {
  text?: string
  fontSize?: number
  color?: string
  staggerMs?: number
  loop?: boolean
}

export function TextReveal({
  text = 'Animateria',
  fontSize = 48,
  color = '#eeeeee',
  staggerMs = 50,
  loop = true,
}: TextRevealProps) {
  const [key, setKey] = useState(0)

  useEffect(() => {
    if (!loop) return
    const chars = text.length
    const duration = chars * staggerMs + 500 + 1200
    const id = setInterval(() => setKey(k => k + 1), duration)
    return () => clearInterval(id)
  }, [text, staggerMs, loop])

  return (
    <div key={key} className="text-reveal-wrap" style={{ fontSize, color, fontWeight: 700 }}>
      {text.split('').map((char, i) => (
        <span
          key={i}
          className="text-reveal-char"
          style={{ animationDelay: `${i * staggerMs}ms` }}
        >
          {char === ' ' ? '\u00a0' : char}
        </span>
      ))}
    </div>
  )
}

export default TextReveal
