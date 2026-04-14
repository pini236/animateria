export type Category = 'animation' | 'effect' | 'ui'

export interface ComponentMeta {
  slug: string
  name: string
  category: Category
  tags: string[]
  description: string
  deps?: string[]   // e.g. ['framer-motion'] — external packages required
}

export function loadRegistry(): ComponentMeta[] {
  // Dynamic require so Next.js doesn't cache the module across builds
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require('../registry.json') as ComponentMeta[]
}

export function getBySlug(slug: string): ComponentMeta | undefined {
  return loadRegistry().find(c => c.slug === slug)
}

export function getByCategory(category: Category): ComponentMeta[] {
  return loadRegistry().filter(c => c.category === category)
}
