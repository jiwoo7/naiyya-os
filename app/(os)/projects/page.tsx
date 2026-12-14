import type { Metadata } from 'next'
import Link from 'next/link'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { StatusBadge } from '@/components/os/ui'
import { projects } from '@/content/projects'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Case studies of SubtleSense, GlowGuide and NAIYYA.OS by Naiyya Thapa.',
}

export default function ProjectsPage() {
  return (
    <ChamberFrame index={2} title="Projects" note="Case files in crystal">
      <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
        Things built and shipped. Each case file says what is live, what is in progress and where its claims come from.
      </p>
      <ul className="grid gap-4 md:grid-cols-3">
        {projects.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/projects/${p.slug}`}
              data-tilt="10"
              className="glass group flex h-full flex-col gap-5 p-6 transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.3em] text-muted-foreground">
                <span>{p.codename}</span>
                <StatusBadge status={p.status} />
              </div>
              <h2 className="font-serif text-4xl font-light text-foreground group-hover:text-primary">{p.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              <ul className="mt-auto flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <li key={t} className="border border-border px-2 py-0.5 text-[9px] tracking-[0.2em] text-muted-foreground">
                    {t.toUpperCase()}
                  </li>
                ))}
              </ul>
              <span className="text-[10px] tracking-[0.3em] text-primary">OPEN CASE FILE →</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Public repositories on{' '}
        <a href="https://github.com/jiwoo7" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          github.com/jiwoo7
        </a>{' '}
        were reviewed. The two portfolio repositories there are early drafts and are not shown as separate projects.
      </p>
    </ChamberFrame>
  )
}
