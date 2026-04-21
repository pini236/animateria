'use client'

import { useState } from 'react'
import { PreviewPanel } from '@/ui/PreviewPanel'
import { CodePanel } from '@/ui/CodePanel'

interface ComponentPageLayoutProps {
  slug: string
  name: string
  description: string
  category: string
  tags: string[]
  tsxHtml: string
  cssHtml: string
  usageHtml: string
  tsxSource: string
}

export function ComponentPageLayout({
  slug, name, description, category, tags,
  tsxHtml, cssHtml, usageHtml, tsxSource,
}: ComponentPageLayoutProps) {
  const [mobileTab, setMobileTab] = useState<'preview' | 'code'>('preview')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── Header ── */}
      <div style={{
        padding: '14px 24px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        flexShrink: 0,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {name}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {description}
          </div>
        </div>
        <div className="comp-tags-desktop" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flexShrink: 0 }}>
          {[category, ...tags].map(tag => (
            <span key={tag} style={{
              fontSize: 10, background: 'var(--accent-dim)', color: 'var(--accent)',
              padding: '2px 8px', borderRadius: 10, border: '1px solid #667eea33',
            }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* ── Mobile tab switcher ── */}
      <div className="comp-mobile-tabs">
        <button
          className={`comp-tab-btn ${mobileTab === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          Preview
        </button>
        <button
          className={`comp-tab-btn ${mobileTab === 'code' ? 'active' : ''}`}
          onClick={() => setMobileTab('code')}
        >
          {'{ }'} Code
        </button>
      </div>

      {/* ── Content — desktop: side by side, mobile: tab controlled ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Preview */}
        <div
          className={mobileTab === 'code' ? 'mobile-hidden' : ''}
          style={{ flex: 1, overflow: 'hidden', display: 'flex' }}
        >
          <PreviewPanel slug={slug} />
        </div>

        {/* Code */}
        <div
          className={mobileTab === 'preview' ? 'mobile-hidden' : ''}
          style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}
        >
          <CodePanel
            tsxHtml={tsxHtml}
            cssHtml={cssHtml}
            usageHtml={usageHtml}
            tsxSource={tsxSource}
          />
        </div>

      </div>
    </div>
  )
}
