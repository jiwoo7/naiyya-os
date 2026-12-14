import type { Milestone } from '@/lib/types'
import { ChamberFrame } from '../chamber-frame'

const PRINCIPLES = [
  { title: 'Perceive with humility', body: 'A system that reads people should know when it is guessing, and say so.' },
  { title: 'Store less, understand more', body: 'The most respectful data is the data that never leaves the person.' },
  { title: 'Build in public, think in private', body: 'Share the work openly. Protect the people the work is about.' },
]

const INTERESTS = ['Affective science', 'Philosophy of mind', 'Interface design', 'Cryptography', 'Anime & world-building', 'Writing']

export function IdentityChamber({ milestones }: { milestones: Milestone[] }) {
  const groups = (['Leadership', 'Experience', 'Achievement'] as const).map((k) => ({
    kind: k,
    items: milestones.filter((m) => m.kind === k),
  }))

  return (
    <ChamberFrame index={4} title="Identity" note="The person behind the process">
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <blockquote className="flex flex-col gap-6 border-l border-primary pl-6 md:pl-10">
          <p className="font-serif text-3xl leading-snug font-light text-balance text-foreground md:text-5xl">
            {'"I want to build technology that notices people without watching them."'}
          </p>
          <footer className="text-[11px] tracking-[0.35em] text-muted-foreground">— NAIYYA, PERSONAL PHILOSOPHY</footer>
        </blockquote>
        <div className="flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            I work where psychology, machine learning and design overlap. Most of my questions start with a feeling
            and end with a system: how would a machine understand this, and should it?
          </p>
          <p>
            NAIYYA.OS is how I keep that work honest. Every project, paper and half-finished idea lives here as a
            running process rather than a finished collection.
          </p>
        </div>
      </div>

      <ol className="grid gap-px border border-border bg-border md:grid-cols-3">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} data-tilt="10" className="flex flex-col gap-3 bg-background/85 p-6 backdrop-blur-md">
            <span className="font-serif text-lg text-primary italic">Principle {['i', 'ii', 'iii'][i]}</span>
            <h3 className="font-serif text-2xl text-foreground">{p.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{p.body}</p>
          </li>
        ))}
      </ol>

      <div className="grid gap-10 md:grid-cols-3">
        {groups.map((g) => (
          <div key={g.kind} className="flex flex-col gap-4">
            <h3 className="border-b border-border pb-3 text-[11px] tracking-[0.35em] text-muted-foreground">
              {g.kind.toUpperCase()}
            </h3>
            <ul className="flex flex-col gap-6">
              {g.items.map((m) => (
                <li key={m.slug} className="flex flex-col gap-1">
                  <span className="text-[10px] tracking-[0.25em] text-primary">{m.period.toUpperCase()}</span>
                  <span className="font-serif text-xl text-foreground">{m.title}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{m.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-[11px] tracking-[0.35em] text-muted-foreground">INTERESTS</h3>
        <ul className="flex flex-wrap gap-x-8 gap-y-2">
          {INTERESTS.map((i) => (
            <li key={i} className="font-serif text-2xl font-light text-foreground/85 italic md:text-3xl">
              {i}
            </li>
          ))}
        </ul>
      </div>
    </ChamberFrame>
  )
}
