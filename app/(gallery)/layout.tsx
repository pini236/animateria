import { GalleryShell } from '@/ui/GalleryShell'
import { loadRegistry } from '@/lib/registry'

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  const registry = loadRegistry()
  return <GalleryShell registry={registry}>{children}</GalleryShell>
}
