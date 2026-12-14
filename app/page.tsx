import { renderMarkdown } from 'v0-cms'
import { Experience } from '@/components/experience'
import { cms } from '@/lib/cms'
import type { OSData } from '@/lib/types'

async function loadData(): Promise<OSData> {
  const [projects, writings, publications, milestones] = await Promise.all([
    cms.getEntries('projects'),
    cms.getEntries('writings'),
    cms.getEntries('publications'),
    cms.getEntries('milestones'),
  ])

  return {
    projects: projects
      .filter((p) => p.data.status === 'published')
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        codename: p.data.codename,
        description: p.data.description ?? '',
        role: p.data.role,
        year: p.data.year,
        artifact: p.data.artifact,
        problem: p.data.problem,
        approach: p.data.approach,
        outcome: p.data.outcome,
        tags: p.data.tags,
        link: p.data.link,
      })),
    writings: writings
      .filter((w) => w.data.status === 'published')
      .map((w) => ({
        slug: w.slug,
        title: w.title,
        description: w.data.description ?? '',
        date: w.data.date,
        kind: w.data.kind,
        readingTime: w.data.readingTime,
        tags: w.data.tags,
        html: renderMarkdown(w.body),
      })),
    publications: publications
      .filter((p) => p.data.status === 'published')
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        venue: p.data.venue,
        year: p.data.year,
        area: p.data.area,
        abstract: p.data.abstract,
        link: p.data.link,
      })),
    milestones: milestones
      .filter((m) => m.data.status === 'published')
      .map((m) => ({
        slug: m.slug,
        title: m.title,
        kind: m.data.kind,
        period: m.data.period,
        detail: m.data.detail,
      })),
  }
}

export default async function Page() {
  const data = await loadData()
  return <Experience data={data} />
}
