import type { Metadata } from 'next'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { CrystalArtifact } from '@/components/os/crystal-artifact'
import { Kicker, StatusBadge } from '@/components/os/ui'
import { pantheon } from '@/content/pantheon'

export const metadata: Metadata = {
  title: 'Aura Pantheon',
  description: 'Naiyya Thapa’s long-term direction: privacy-first, on-device AI, Aura Selene and an evolving roadmap.',
}

export default function PantheonPage() {
  return (
    <ChamberFrame index={8} title="Aura Pantheon" note="What comes next">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="glass relative aspect-square w-full overflow-hidden">
          <CrystalArtifact variant="selene" label="Interactive crystalline artifact representing Aura Selene" className="absolute inset-0" />
          <span className="absolute top-4 left-4 text-[10px] tracking-[0.3em] text-muted-foreground">AURA SELENE · CONCEPT</span>
        </div>
        <div className="flex flex-col gap-6">
          <p className="text-base leading-relaxed text-pretty text-muted-foreground">{pantheon.intro}</p>
          <div className="flex items-center gap-3">
            <h2 className="font-serif text-4xl font-light text-foreground md:text-5xl">{pantheon.selene.title}</h2>
            <StatusBadge status={pantheon.selene.status} />
          </div>
          <p className="text-base leading-relaxed text-pretty text-foreground/90">{pantheon.selene.body}</p>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <Kicker>BINDING VOWS · THE PRINCIPLES EVERY PANTHEON SYSTEM KEEPS</Kicker>
        <dl className="grid gap-px border border-border bg-border sm:grid-cols-2">
          {pantheon.vows.map((t) => (
            <div key={t.k} data-tilt="10" className="flex flex-col gap-2 bg-background/85 p-6 backdrop-blur-md">
              <dt className="text-[11px] tracking-[0.3em] text-primary">{t.k}</dt>
              <dd className="font-serif text-xl leading-snug text-foreground">{t.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>FUTURE EXPLORATIONS · NOT YET BUILT</Kicker>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pantheon.explorations.map((e) => (
            <li key={e.k} className="flex flex-col gap-2 border border-dashed border-border p-5">
              <span className="font-serif text-xl text-foreground">{e.k}</span>
              <span className="text-sm text-muted-foreground">{e.v}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>EVOLVING ROADMAP</Kicker>
        <ol className="flex flex-col border-t border-border">
          {pantheon.roadmap.map((r) => (
            <li key={r.label} className="grid items-center gap-2 border-b border-border py-4 md:grid-cols-[14rem_1fr_auto] md:gap-6">
              <span className="font-serif text-xl text-foreground">{r.label}</span>
              <span className="text-sm text-muted-foreground">{r.note}</span>
              <StatusBadge status={r.status} />
            </li>
          ))}
        </ol>
      </section>
    </ChamberFrame>
  )
}
