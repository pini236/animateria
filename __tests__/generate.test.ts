// animateria/__tests__/generate.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'fs'
import { join } from 'path'
import { generate } from '../scripts/generate'

const fixtureDir = join(process.cwd(), '__test-fixture__')

function writeFixtureComponent(slug: string, meta: string) {
  const dir = join(fixtureDir, 'components', slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'meta.ts'), meta)
  writeFileSync(join(dir, 'index.tsx'), `export function ${slug}() { return null }`)
}

beforeEach(() => {
  mkdirSync(join(fixtureDir, 'components'), { recursive: true })
})

afterEach(() => {
  rmSync(fixtureDir, { recursive: true, force: true })
})

describe('generate()', () => {
  it('creates registry.json with correct metadata', () => {
    writeFixtureComponent('blob-morph', `
      export const meta = {
        slug: 'blob-morph',
        name: 'Blob Morph',
        category: 'animation',
        tags: ['organic', 'loop'],
        description: 'Morphing blob',
      }
    `)

    generate(fixtureDir)

    const registry = JSON.parse(readFileSync(join(fixtureDir, 'registry.json'), 'utf-8'))
    expect(registry).toHaveLength(1)
    expect(registry[0]).toMatchObject({
      slug: 'blob-morph',
      name: 'Blob Morph',
      category: 'animation',
      tags: ['organic', 'loop'],
      description: 'Morphing blob',
    })
  })

  it('sorts components alphabetically by slug', () => {
    writeFixtureComponent('z-last', `export const meta = { slug: 'z-last', name: 'Z', category: 'ui', tags: [], description: '' }`)
    writeFixtureComponent('a-first', `export const meta = { slug: 'a-first', name: 'A', category: 'ui', tags: [], description: '' }`)

    generate(fixtureDir)

    const registry = JSON.parse(readFileSync(join(fixtureDir, 'registry.json'), 'utf-8'))
    expect(registry[0].slug).toBe('a-first')
    expect(registry[1].slug).toBe('z-last')
  })

  it('creates components/map.tsx with correct imports', () => {
    writeFixtureComponent('glow-pulse', `export const meta = { slug: 'glow-pulse', name: 'Glow Pulse', category: 'animation', tags: [], description: '' }`)

    generate(fixtureDir)

    const map = readFileSync(join(fixtureDir, 'components', 'map.tsx'), 'utf-8')
    expect(map).toContain("import { GlowPulse } from './glow-pulse'")
    expect(map).toContain("'glow-pulse': GlowPulse")
  })

  it('skips directories without meta.ts', () => {
    mkdirSync(join(fixtureDir, 'components', 'no-meta'), { recursive: true })
    writeFixtureComponent('has-meta', `export const meta = { slug: 'has-meta', name: 'Has Meta', category: 'ui', tags: [], description: '' }`)

    generate(fixtureDir)

    const registry = JSON.parse(readFileSync(join(fixtureDir, 'registry.json'), 'utf-8'))
    expect(registry).toHaveLength(1)
    expect(registry[0].slug).toBe('has-meta')
  })
})
