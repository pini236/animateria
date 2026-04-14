'use client'
import { useRef, useCallback } from 'react'
import './style.css'

interface MagneticButtonProps {
  label?: string
  strength?: number
}

export function MagneticButton({ label = 'Hover me', strength = 0.35 }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
    },
    [strength]
  )

  const onMouseLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = 'translate(0, 0)'
  }, [])

  return (
    <button ref={ref} className="magnetic-btn" onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
      {label}
    </button>
  )
}

export default MagneticButton
