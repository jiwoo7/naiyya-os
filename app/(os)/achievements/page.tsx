import type { Metadata } from 'next'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { SmartLink, VerifyBadge, formatDate } from '@/components/os/ui'
import { achievements } from '@/content/achievements'

export const metadata: Metadata = {
  title: 'Achievements',
  description: 'A timeline of Naiyya Thapa’s achievements, each marked as verified, self-reported or conflicting.',
}

export default function AchievementsPage() {
  const dated = achievements.filter((a) => a.date)
  const undated = achievements.filter((a) => !a.date)
  const counts = {
    verified: achievements.filter((a) => a.verification === 'verified').length,
    self: achievements.filter((a) => a.verification === 'self-reported').length,
    conflicting: achievements.filter((a) => a.verification === 'conflicting').length,
  }

  const Item = ({ a }: { a: (typeof achievements)[number] }) => (
    <li className="relative grid gap-2 pb-10 pl-8 md:grid-cols-[10rem_1fr] md:gap-8 md:pl-0">
      <span aria-hidden="true" className="absolute top-1.5 left-0 size-2.5 rotate-45 border border-primary bg-background md:left-[10.6rem]" />
      <span className="text-[10px] tracking-[0.25em] text-primary md:pt-1 md:text-right">{formatDate(a.date).toUpperCase()}</span>
      <div data-tilt="4" className="glass flex flex-col gap-3 p-5 md:ml-8">
        <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-[0.3em] text-muted-foreground">
          <VerifyBadge v={a.verification} />
          <span>{a.category.toUpperCase()}</span>
        </div>
        <h2 className="font-serif text-2xl text-foreground">{a.title}</h2>
        <p className="text-sm leading-relaxed text-foreground/85">{a.description}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">{a.context}</p>
        <div className="flex flex-wrap gap-4 text-[10px] tracking-[0.25em]">
          {a.url && (
            <SmartLink href={a.url} className="text-primary hover:underline">
              DETAILS →
            </SmartLink>
          )}
          {a.sourceUrl && (
            <SmartLink href={a.sourceUrl} className="text-primary hover:underline">
              SOURCE ↗
            </SmartLink>
          )}
        </div>
      </div>
    </li>
  )

  return (
    <ChamberFrame index={5} title="Achievements" note="The timeline">
      <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
        {counts.verified} verified against a public source, {counts.self} self-reported and {counts.conflicting} where sources
        disagree. Nothing here is rounded up.
      </p>
      <ol className="relative before:absolute before:top-2 before:bottom-0 before:left-[0.3rem] before:w-px before:bg-border md:before:left-[10.9rem]">
        {dated.map((a) => (
          <Item key={a.slug} a={a} />
        ))}
      </ol>
      <h2 className="text-[11px] tracking-[0.35em] text-muted-foreground">UNDATED · AWAITING DETAILS</h2>
      <ol className="relative before:absolute before:top-2 before:bottom-0 before:left-[0.3rem] before:w-px before:bg-border md:before:left-[10.9rem]">
        {undated.map((a) => (
          <Item key={a.slug} a={a} />
        ))}
      </ol>
    </ChamberFrame>
  )
}
