import { CHAMBERS, type ChamberId, type OSData } from '@/lib/types'
import { Scramble } from '../scramble'

type Props = {
  data: OSData
  onNavigate: (id: ChamberId) => void
}

export function HomeChamber({ data, onNavigate }: Props) {
  const readouts = [
    { k: 'PROJECTS', v: data.projects.length },
    { k: 'PUBLICATIONS', v: data.publications.length },
    { k: 'ARCHIVE ENTRIES', v: data.writings.length },
  ]

  return (
    <section aria-labelledby="home-title" className="flex min-h-[calc(100svh-8rem)] flex-col justify-between gap-16">
      <div className="flex flex-col gap-8 pt-6 md:pt-16">
        <p className="animate-rise text-[11px] tracking-[0.4em] text-primary" style={{ animationDelay: '200ms' }}>
          SESSION OPEN · ACCESS LEVEL: GUEST<span className="animate-blink">_</span>
        </p>
        <h1
          id="home-title"
          className="animate-rise text-gloss font-serif text-6xl leading-none font-light tracking-tight sm:text-8xl lg:text-[10rem]"
          style={{ animationDelay: '350ms' }}
        >
          <Scramble text="NAIYYA.OS" delay={450} />
        </h1>
        <p
          className="animate-rise text-sm tracking-[0.5em] text-foreground md:text-base"
          style={{ animationDelay: '550ms' }}
        >
          A MIND IN PROGRESS.
        </p>
        <p
          className="animate-rise max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground md:text-base"
          style={{ animationDelay: '700ms' }}
        >
          An independent researcher and builder working at the edge of affective computing, cross-cultural AI and
          privacy-first technology. This system is the running record: experiments, papers, essays and the things
          that ship.
        </p>
      </div>

      <div data-tilt="4" className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-[1.3fr_1fr]">
        <nav aria-label="Chamber index" className="bg-background/80 backdrop-blur-md">
          <ul className="flex flex-col">
            {CHAMBERS.slice(1).map((c, i) => (
              <li key={c.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  onClick={() => onNavigate(c.id)}
                  className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-card focus-visible:bg-card focus-visible:outline-none"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="text-[11px] text-muted-foreground">{String(i + 2).padStart(2, '0')}</span>
                    <span className="text-sm tracking-[0.25em] text-foreground group-hover:text-primary">
                      {c.label}
                    </span>
                  </span>
                  <span className="hidden font-serif text-base text-muted-foreground italic sm:inline">{c.note}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <dl className="grid grid-cols-3 bg-background/80 backdrop-blur-md md:grid-cols-1">
          {readouts.map((r) => (
            <div key={r.k} className="flex flex-col justify-center gap-1 border-border px-5 py-4 md:border-b md:last:border-b-0">
              <dt className="text-[10px] tracking-[0.3em] text-muted-foreground">{r.k}</dt>
              <dd className="font-serif text-4xl font-light text-foreground">{String(r.v).padStart(2, '0')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
