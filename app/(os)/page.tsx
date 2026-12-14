import Link from 'next/link'
import { Scramble } from '@/components/os/scramble'
import { StatusBadge } from '@/components/os/ui'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { papers } from '@/content/research'
import { articles } from '@/content/writing'
import { CHAMBERS } from '@/lib/chambers'

export default function HomePage() {
  const readouts = [
    { k: 'PROJECTS', v: projects.length },
    { k: 'PAPERS', v: papers.length },
    { k: 'ESSAYS', v: articles.length },
  ]
  const latest = articles[0]
  const paper = papers[0]

  return (
    <section aria-labelledby="home-title" className="flex flex-col gap-16">
      <div className="flex flex-col gap-7 pt-4 md:pt-12">
        <p className="animate-rise text-[11px] tracking-[0.4em] text-primary" style={{ animationDelay: '200ms' }}>
          SESSION OPEN · ACCESS LEVEL: GUEST<span className="animate-blink">_</span>
        </p>
        <h1
          id="home-title"
          className="animate-rise text-gloss font-serif text-6xl leading-none font-light tracking-tight sm:text-8xl lg:text-[9rem]"
          style={{ animationDelay: '350ms' }}
        >
          <Scramble text="NAIYYA.OS" delay={450} />
        </h1>
        <p className="animate-rise text-sm tracking-[0.5em] text-foreground md:text-base" style={{ animationDelay: '550ms' }}>
          {profile.name.toUpperCase()} · A MIND IN PROGRESS.
        </p>
        <p className="animate-rise max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground md:text-base" style={{ animationDelay: '700ms' }}>
          {profile.intro[0]} {profile.intro[2]}
        </p>
        <p className="animate-rise text-[10px] tracking-[0.3em] text-muted-foreground" style={{ animationDelay: '850ms' }}>
          {profile.location.toUpperCase()} · {profile.role.toUpperCase()}
        </p>
      </div>

      <div data-tilt="4" className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-[1.3fr_1fr]">
        <nav aria-label="Chamber index" className="bg-background/80 backdrop-blur-md">
          <ul className="grid sm:grid-cols-1">
            {CHAMBERS.slice(1).map((c, i) => (
              <li key={c.id} className="border-b border-border last:border-b-0">
                <Link
                  href={c.href}
                  className="group flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-card focus-visible:bg-card focus-visible:outline-none"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="text-[11px] text-muted-foreground">{String(i + 2).padStart(2, '0')}</span>
                    <span className="text-sm tracking-[0.25em] text-foreground group-hover:text-primary">{c.label}</span>
                  </span>
                  <span className="hidden font-serif text-base text-muted-foreground italic sm:inline">{c.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col bg-background/80 backdrop-blur-md">
          <dl className="grid grid-cols-3 border-b border-border">
            {readouts.map((r) => (
              <div key={r.k} className="flex flex-col gap-1 px-5 py-4">
                <dt className="text-[10px] tracking-[0.3em] text-muted-foreground">{r.k}</dt>
                <dd className="font-serif text-4xl font-light text-foreground">{String(r.v).padStart(2, '0')}</dd>
              </div>
            ))}
          </dl>
          <ul className="flex flex-1 flex-col">
            <li className="border-b border-border">
              <Link href="/projects/subtlesense" className="group flex flex-col gap-2 px-5 py-4 hover:bg-card">
                <span className="flex items-center justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
                  FEATURED PROJECT <StatusBadge status="live" />
                </span>
                <span className="font-serif text-2xl text-foreground group-hover:text-primary">SubtleSense</span>
                <span className="text-xs leading-relaxed text-muted-foreground">AI emotion analysis for the feelings people do not say out loud.</span>
              </Link>
            </li>
            <li className="border-b border-border">
              <Link href={`/research/${paper.slug}`} className="group flex flex-col gap-2 px-5 py-4 hover:bg-card">
                <span className="flex items-center justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
                  RESEARCH · DOI <StatusBadge status="published" />
                </span>
                <span className="font-serif text-xl leading-snug text-foreground group-hover:text-primary">Negative affect skew in low-resolution emotion recognition</span>
              </Link>
            </li>
            <li>
              <Link href={`/writing/${latest.slug}`} className="group flex flex-col gap-2 px-5 py-4 hover:bg-card">
                <span className="text-[10px] tracking-[0.3em] text-muted-foreground">LATEST ESSAY</span>
                <span className="font-serif text-xl leading-snug text-foreground group-hover:text-primary">{latest.title}</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
