// animateria/app/page.tsx
import { redirect } from 'next/navigation'
import { loadRegistry } from '@/lib/registry'

export default function HomePage() {
  const registry = loadRegistry()
  if (registry.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
        No components yet. Run <code style={{ background: 'var(--bg-tertiary)', padding: '2px 6px', borderRadius: 4 }}>npm run generate</code> after adding components.
      </div>
    )
  }
  redirect(`/${registry[0].slug}`)
}
