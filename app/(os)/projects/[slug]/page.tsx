import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CrystalArtifact } from '@/components/os/crystal-artifact'
import { Kicker, LinkButton, StatusBadge, VerifyBadge } from '@/components/os/ui'
import { getProject, projects } from '@/content/projects'

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug)
  if (!p) return {}
  return {
    title: p.title,
    description: p.description,
    openGraph: { title: `${p.title} — NAIYYA.OS`, description: p.description, images: p.image ? [p.image] : undefined },
  }
}

export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug)
  if (!p) notFound()

  return (
    <article aria-labelledby="project-title" className="animate-chamber flex flex-col gap-12">
      <header className="flex flex-col gap-4 border-b border-border pb-8">
        <Link href="/projects" className="text-[10px] tracking-[0.3em] text-muted-foreground hover:text-primary">
          ← PROJECTS / {p.codename}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={p.status} />
          <span className="text-[10px] tracking-[0.3em] text-muted-foreground">
            {p.category.toUpperCase()}
            {p.date ? ` · ${p.date.toUpperCase()}` : ''}
          </span>
        </div>
        <h1 id="project-title" className="text-gloss font-serif text-6xl font-light md:text-8xl">
          {p.title}
        </h1>
        <p className="max-w-3xl text-lg leading-relaxed text-pretty text-muted-foreground">{p.description}</p>
        <p className="text-[11px] tracking-[0.3em] text-primary">{p.role.toUpperCase()}</p>
        <div className="flex flex-wrap gap-2">
          {p.links.map((l) => (
            <LinkButton key={l.url} href={l.url}>
              {l.label.toUpperCase()}
            </LinkButton>
          ))}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="glass relative min-h-80 overflow-hidden lg:sticky lg:top-8 lg:min-h-[28rem] lg:self-start">
          <span className="absolute top-4 left-4 z-10 text-[10px] tracking-[0.3em] text-muted-foreground">{p.codename}</span>
          <span className="absolute top-4 right-4 z-10 text-[10px] tracking-[0.3em] text-muted-foreground">DRAG TO ROTATE</span>
          <CrystalArtifact variant={p.artifact} label={`Interactive crystalline artifact representing ${p.title}`} className="absolute inset-0" />
        </div>

        <div className="flex flex-col gap-10">
          {p.sections.map((s) => (
            <section key={s.heading} className="flex flex-col gap-3">
              <Kicker>{s.heading.toUpperCase()}</Kicker>
              {typeof s.body === 'string' ? (
                <p className="text-sm leading-relaxed text-foreground/90 md:text-base">{s.body}</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {s.body.map((b) => (
                    <li key={b} className="flex gap-3 text-sm leading-relaxed text-foreground/90 md:text-base">
                      <span className="mt-2.5 size-1 shrink-0 bg-primary" aria-hidden="true" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>

      {p.metrics && (
        <section className="flex flex-col gap-4">
          <Kicker>PRODUCT METRICS · WITH METHODOLOGY</Kicker>
          <div className="grid gap-px border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
            {p.metrics.map((m) => (
              <div key={m.label} data-tilt="8" className="flex flex-col gap-3 bg-background/85 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[0.3em] text-muted-foreground">{m.label.toUpperCase()}</span>
                  <VerifyBadge v={m.verification} />
                </div>
                <span className="font-serif text-4xl font-light text-foreground">{m.value}</span>
                <p className="text-xs leading-relaxed text-muted-foreground">{m.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {p.stack && (
        <section className="flex flex-col gap-4">
          <Kicker>TECHNOLOGY STACK</Kicker>
          <dl className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {p.stack.map((s) => (
              <div key={s.name} className="grid grid-cols-[11rem_1fr] gap-4 border-b border-border pb-3">
                <dt className="text-xs text-primary">{s.name}</dt>
                <dd className="text-xs leading-relaxed text-muted-foreground">{s.role}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {p.screenshots && (
        <section className="flex flex-col gap-4">
          <Kicker>SCREENSHOTS · CAPTURED FROM THE LIVE APP</Kicker>
          <ul className="grid gap-4 md:grid-cols-3">
            {p.screenshots.map((s) => (
              <li key={s.src}>
                <figure data-tilt="6" className="glass flex flex-col gap-2 p-2">
                  <a href={s.src} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.src} alt={s.alt} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                  </a>
                  <figcaption className="px-1 pb-1 text-xs text-muted-foreground">{s.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Other projects" className="flex flex-wrap gap-3 border-t border-border pt-6">
        {projects
          .filter((x) => x.slug !== p.slug)
          .map((x) => (
            <LinkButton key={x.slug} href={`/projects/${x.slug}`}>
              {x.title.toUpperCase()} →
            </LinkButton>
          ))}
      </nav>
    </article>
  )
}
