import type { Metadata } from 'next'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { SmartLink, StatusBadge } from '@/components/os/ui'
import { experience } from '@/content/experience'

export const metadata: Metadata = {
  title: 'Leadership & Experience',
  description: 'Naiyya Thapa’s leadership as Head Girl, founder of SubtleSense and the Code Aura club, independent research and Kode With Klossy.',
}

export default function ExperiencePage() {
  const groups = ['Leadership', 'Entrepreneurship', 'Research', 'Experience'].map((k) => ({
    kind: k,
    items: experience.filter((e) => e.category === k),
  }))
  return (
    <ChamberFrame index={6} title="Leadership & Experience" note="Leadership and work">
      <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
        What each role involved and what came of it. Leadership roles are listed as provided by Naiyya; dates and outcomes will be
        added as they are confirmed.
      </p>
      {groups.map((g) => (
        <section key={g.kind} className="flex flex-col gap-4">
          <h2 className="border-b border-border pb-3 text-[11px] tracking-[0.35em] text-muted-foreground">{g.kind.toUpperCase()}</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {g.items.map((r) => (
              <li key={r.slug} data-tilt="6" className="glass flex flex-col gap-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[0.3em] text-primary">
                    {r.organisation.toUpperCase()}
                    {r.date ? ` · ${r.date.toUpperCase()}` : ''}
                  </span>
                  <StatusBadge status={r.status} />
                </div>
                <h3 className="font-serif text-3xl font-light text-foreground">{r.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] tracking-[0.3em] text-muted-foreground">RESPONSIBILITIES</span>
                  <ul className="flex flex-col gap-1.5">
                    {r.responsibilities.map((x) => (
                      <li key={x} className="flex gap-3 text-sm text-foreground/90">
                        <span className="mt-2 size-1 shrink-0 bg-primary" aria-hidden="true" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
                {r.outcomes && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] tracking-[0.3em] text-muted-foreground">OUTCOMES</span>
                    <ul className="flex flex-col gap-1.5">
                      {r.outcomes.map((x) => (
                        <li key={x} className="flex gap-3 text-sm text-foreground/90">
                          <span className="mt-2 size-1 shrink-0 bg-emerald-300" aria-hidden="true" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {r.url && (
                  <SmartLink href={r.url} className="mt-auto text-[10px] tracking-[0.3em] text-primary hover:underline">
                    SEE THE WORK →
                  </SmartLink>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </ChamberFrame>
  )
}
