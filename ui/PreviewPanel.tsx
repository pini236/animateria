// animateria/ui/PreviewPanel.tsx
'use client'

import { useState } from 'react'
import { componentMap } from '@/components/map'

type Bg = 'dark' | 'light' | 'transparent'

const BG_STYLES: Record<Bg, React.CSSProperties> = {
  dark: { background: '#080810' },
  light: { background: '#f0f0f5' },
  transparent: {
    background: 'transparent',
    backgroundImage:
      'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
    backgroundSize: '16px 16px',
    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
  },
}

interface PreviewPanelProps {
  slug: string
}

export function PreviewPanel({ slug }: PreviewPanelProps) {
  const [bg, setBg] = useState<Bg>('dark')
  const Component = componentMap[slug]

  return (
    <div
      style={{
        flex: 1,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRight: '1px solid var(--border)',
        ...BG_STYLES[bg],
      }}
    >
      {/* Label */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 16,
          fontSize: 10,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '1px',
        }}
      >
        Live Preview
      </div>

      {/* Component */}
      {Component ? (
        <Component />
      ) : (
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Component not found</p>
      )}

      {/* Background toggle */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 6,
        }}
      >
        {(['dark', 'light', 'transparent'] as Bg[]).map(b => (
          <button
            key={b}
            onClick={() => setBg(b)}
            style={{
              background: bg === b ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
              border: bg === b ? '1px solid var(--accent)' : '1px solid var(--border)',
              color: bg === b ? 'var(--accent)' : 'var(--text-secondary)',
              fontSize: 11,
              padding: '4px 12px',
              borderRadius: 6,
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {b}
          </button>
        ))}
      </div>
    </div>
  )
}
