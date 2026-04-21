import { notFound } from 'next/navigation'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { codeToHtml } from 'shiki'
import { getBySlug, loadRegistry } from '@/lib/registry'
import { ComponentPageLayout } from '@/ui/ComponentPageLayout'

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
    '// Minimal usage — all props have defaults',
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
    <ComponentPageLayout
      slug={slug}
      name={meta.name}
      description={meta.description}
      category={meta.category}
      tags={meta.tags}
      tsxHtml={tsxHtml}
      cssHtml={cssHtml}
      usageHtml={usageHtml}
      tsxSource={tsxSource}
    />
  )
}
