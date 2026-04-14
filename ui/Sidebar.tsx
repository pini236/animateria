// animateria/ui/Sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useMemo } from 'react'
import type { ComponentMeta, Category } from '@/lib/registry'

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'animation', label: 'Animations' },
  { key: 'effect', label: 'Effects' },
  { key: 'ui', label: 'UI Components' },
]

interface SidebarProps {
  registry: ComponentMeta[]
}

export function Sidebar({ registry }: SidebarProps) {
  const pathname = usePathname()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!query.trim()) return registry
    const q = query.toLowerCase()
    return registry.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.tags.some(t => t.includes(q)) ||
        c.description.toLowerCase().includes(q)
    )
  }, [registry, query])

  return (
    <aside
      style={{
        width: 220,
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid var(--border)' }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            background: 'linear-gradient(135deg, #667eea, #f093fb)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.3px',
          }}
        >
          animateria
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
          {registry.length} components
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '10px 12px 0' }}>
        <div
          style={{
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border)',
            borderRadius: 6,
            padding: '6px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>⌕</span>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search..."
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: 12,
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
        {CATEGORIES.map(({ key, label }) => {
          const items = filtered.filter(c => c.category === key)
          if (items.length === 0) return null
          return (
            <div key={key} style={{ marginBottom: 4 }}>
              <div
                style={{
                  fontSize: 9,
                  textTransform: 'uppercase',
                  letterSpacing: '1.2px',
                  color: 'var(--text-muted)',
                  padding: '8px 16px 4px',
                }}
              >
                {label}
              </div>
              {items.map(item => {
                const isActive = pathname === `/${item.slug}`
                return (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 16px',
                      fontSize: 12,
                      color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                      background: isActive ? 'var(--accent-dim)' : 'transparent',
                      borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                      textDecoration: 'none',
                      transition: 'all 0.15s',
                    }}
                  >
                    {item.name}
                  </Link>
                )
              })}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
