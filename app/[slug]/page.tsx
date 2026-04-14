// animateria/app/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { codeToHtml } from 'shiki'
import { getBySlug, loadRegistry } from '@/lib/registry'
import { PreviewPanel } from '@/ui/PreviewPanel'
import { CodePanel } from '@/ui/CodePanel'

function toPascalCase(slug: string): string {
  return slug.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('')
}

export async function generateStaticParams() {
  return loadRegistry().map(c => ({ slug: c.slug }))
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const meta = getBySlug(slug)
  if (!meta) notFound()

  const componentDir = join(process.cwd(), 'components', slug)
  const tsxSource = readFileSync(join(componentDir, 'index.tsx'), 'utf-8')
  const cssSource = existsSync(join(componentDir, 'style.css'))
    ? readFileSync(join(componentDir, 'style.css'), 'utf-8')
    : '/* no styles */'

  const usageSource = [
    `import { ${toPascalCase(slug)} } from '@/components/${slug}'`,
    '',
    `// Minimal usage — all props have defaults`,
    `<${toPascalCase(slug)} />`,
    ...(meta.deps && meta.deps.length > 0
      ? ['', `// Requires: npm install ${meta.deps.join(' ')}`]
      : []),
  ].join('\n')

  const [tsxHtml, cssHtml, usageHtml] = await Promise.all([
    codeToHtml(tsxSource, { lang: 'tsx', theme: 'one-dark-pro' }),
    codeToHtml(cssSource, { lang: 'css', theme: 'one-dark-pro' }),
    codeToHtml(usageSource, { lang: 'tsx', theme: 'one-dark-pro' }),
  ])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header */}
      <div
        style={{
          padding: '14px 24px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
            {meta.name}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            {meta.description}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[meta.category, ...meta.tags].map(tag => (
            <span
              key={tag}
              style={{
                fontSize: 10,
                background: 'var(--accent-dim)',
                color: 'var(--accent)',
                padding: '2px 8px',
                borderRadius: 10,
                border: '1px solid #667eea33',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <PreviewPanel slug={slug} />
        <CodePanel
          tsxHtml={tsxHtml}
          cssHtml={cssHtml}
          usageHtml={usageHtml}
          tsxSource={tsxSource}
        />
      </div>
    </div>
  )
}
