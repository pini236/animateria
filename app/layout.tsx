// animateria/app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { Sidebar } from '@/ui/Sidebar'
import { loadRegistry } from '@/lib/registry'

export const metadata: Metadata = {
  title: 'Animateria',
  description: 'Personal animation and component gallery',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const registry = loadRegistry()

  return (
    <html lang="en">
      <body>
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
          <Sidebar registry={registry} />
          <main style={{ flex: 1, overflow: 'hidden' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
