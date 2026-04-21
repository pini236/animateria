import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Animateria',
  description: 'Personal animation and component gallery',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
