// animateria/ui/CodePanel.tsx
'use client'

import { useState } from 'react'

type Tab = 'tsx' | 'css' | 'usage'

interface CodePanelProps {
  tsxHtml: string
  cssHtml: string
  usageHtml: string
  tsxSource: string
}

export function CodePanel({ tsxHtml, cssHtml, usageHtml, tsxSource }: CodePanelProps) {
  const [tab, setTab] = useState<Tab>('tsx')
  const [copied, setCopied] = useState(false)

  const html = { tsx: tsxHtml, css: cssHtml, usage: usageHtml }[tab]

  async function handleCopy() {
    await navigator.clipboard.writeText(tsxSource)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      style={{
        width: 400,
        display: 'flex',
        flexDirection: 'column',
        background: '#0a0a14',
        flexShrink: 0,
      }}
    >
      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--border)',
          padding: '0 16px',
        }}
      >
        {(['tsx', 'css', 'usage'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              fontSize: 11,
              padding: '10px 12px',
              color: tab === t ? '#a78bfa' : 'var(--text-muted)',
              background: 'none',
              border: 'none',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              marginBottom: -1,
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            {t === 'tsx' ? 'React (TSX)' : t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Code */}
      <div
        style={{ flex: 1, overflowY: 'auto', padding: 16 }}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Copy button */}
      <div style={{ padding: '0 16px 16px' }}>
        <button
          onClick={handleCopy}
          style={{
            width: '100%',
            background: copied ? '#1a2e1a' : 'var(--accent-dim)',
            border: `1px solid ${copied ? '#43e97b33' : 'var(--accent)'}`,
            color: copied ? '#43e97b' : 'var(--accent)',
            fontSize: 11,
            padding: 8,
            borderRadius: 6,
            cursor: 'pointer',
            textAlign: 'center',
            letterSpacing: '0.3px',
            transition: 'all 0.2s',
          }}
        >
          {copied ? '✓ Copied!' : '⎘ Copy component'}
        </button>
      </div>
    </div>
  )
}
