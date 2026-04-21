'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentMeta, Category } from '@/lib/registry'

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'animation', label: 'Animations' },
  { key: 'effect', label: 'Effects' },
  { key: 'ui', label: 'UI Components' },
]

interface GalleryShellProps {
  registry: ComponentMeta[]
  children: React.ReactNode
}

export function GalleryShell({ registry, children }: GalleryShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [query, setQuery] = useState('')
  const pathname = usePathname()

  // Close drawer on navigation
  useEffect(() => { setDrawerOpen(false) }, [pathname])

  // Lock body scroll when drawer is open on mobile
  useEffect(() => {
    if (drawerOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  const filtered = useMemo(() => {
    if (!query.trim()) return registry
    const q = query.toLowerCase()
    return registry.filter(
      c => c.name.toLowerCase().includes(q) ||
           c.tags.some(t => t.includes(q)) ||
           c.description.toLowerCase().includes(q)
    )
  }, [registry, query])

  const sidebarContent = (
    <>
      {/* Search */}
      <div style={{ padding: '10px 12px 0' }}>
        <div style={{
          background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
          borderRadius: 6, padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>⌕</span>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search..."
            style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 12, width: '100%' }}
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
              <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '1.2px', color: 'var(--text-muted)', padding: '8px 16px 4px' }}>
                {label}
              </div>
              {items.map(item => {
                const isActive = pathname === `/${item.slug}`
                return (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '7px 16px', fontSize: 12,
                      color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                      background: isActive ? 'var(--accent-dim)' : 'transparent',
                      borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                      textDecoration: 'none', transition: 'all 0.15s',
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
    </>
  )

  return (
    <div className="gallery-shell">

      {/* ── Mobile header ── */}
      <header className="gallery-mobile-header">
        <button
          className="gallery-hamburger"
          onClick={() => setDrawerOpen(v => !v)}
          aria-label="Toggle menu"
        >
          <span className={`ham-icon ${drawerOpen ? 'open' : ''}`}>
            <span /><span /><span />
          </span>
        </button>
        <span className="gallery-mobile-logo">animateria</span>
        <span className="gallery-mobile-count">{registry.length} components</span>
      </header>

      {/* ── Backdrop ── */}
      {drawerOpen && (
        <div className="gallery-backdrop" onClick={() => setDrawerOpen(false)} />
      )}

      {/* ── Sidebar (desktop: fixed, mobile: drawer) ── */}
      <aside className={`gallery-sidebar-wrap ${drawerOpen ? 'open' : ''}`}>
        {/* Desktop header */}
        <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <div style={{
            fontSize: 15, fontWeight: 700,
            background: 'linear-gradient(135deg, #667eea, #f093fb)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.3px',
          }}>
            animateria
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
            {registry.length} components
          </div>
        </div>
        {sidebarContent}
      </aside>

      {/* ── Main content ── */}
      <main className="gallery-main">
        {children}
      </main>
    </div>
  )
}
