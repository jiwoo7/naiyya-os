import type { MetadataRoute } from 'next'
import { projects } from '@/content/projects'
import { papers } from '@/content/research'
import { articles } from '@/content/writing'
import { CHAMBERS } from '@/lib/chambers'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...CHAMBERS.map((c) => c.href),
    ...projects.map((p) => `/projects/${p.slug}`),
    ...papers.map((p) => `/research/${p.slug}`),
    ...articles.map((a) => `/writing/${a.slug}`),
  ]
  return paths.map((p) => ({ url: `${SITE_URL}${p === '/' ? '' : p}`, changeFrequency: 'monthly', priority: p === '/' ? 1 : 0.7 }))
}
