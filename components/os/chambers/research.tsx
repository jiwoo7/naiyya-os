'use client'

import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import type { Publication } from '@/lib/types'
import { ChamberFrame } from '../chamber-frame'

const AFFECTS = [
  { label: 'Calm', v: 0.55, a: -0.6 },
  { label: 'Content', v: 0.75, a: -0.25 },
  { label: 'Joy', v: 0.8, a: 0.45 },
  { label: 'Excitement', v: 0.5, a: 0.8 },
  { label: 'Tension', v: -0.4, a: 0.7 },
  { label: 'Fear', v: -0.7, a: 0.55 },
  { label: 'Sadness', v: -0.7, a: -0.45 },
  { label: 'Fatigue', v: -0.25, a: -0.8 },
  { label: 'Ambiguous', v: 0.05, a: 0.1 },
]

const AGREEMENT = [
  { group: 'Annotator group A', value: 0.82 },
  { group: 'Annotator group B', value: 0.64 },
  { group: 'Annotator group C', value: 0.51 },
  { group: 'Annotator group D', value: 0.47 },
]

function Circumplex() {
  const [hover, setHover] = useState<number | null>(null)
  const S = 300
  const to = (v: number) => S / 2 + v * (S / 2 - 26)
  return (
    <figure data-tilt="6" className="glass flex flex-col gap-4 p-5">
      <figcaption className="flex items-center justify-between text-[11px] tracking-[0.3em] text-muted-foreground">
        <span>AFFECT CIRCUMPLEX</span>
        <span className="text-primary">{hover !== null ? AFFECTS[hover].label.toUpperCase() : 'HOVER A STATE'}</span>
      </figcaption>
      <svg viewBox={`0 0 ${S} ${S}`} className="w-full" role="img" aria-label="Valence and arousal circumplex with nine affective states and uncertainty halos">
        {[0.33, 0.66, 1].map((r) => (
          <circle key={r} cx={S / 2} cy={S / 2} r={r * (S / 2 - 26)} fill="none" stroke="var(--border)" />
        ))}
        <line x1={26} x2={S - 26} y1={S / 2} y2={S / 2} stroke="var(--border)" />
        <line y1={26} y2={S - 26} x1={S / 2} x2={S / 2} stroke="var(--border)" />
        <text x={S - 24} y={S / 2 - 6} fill="var(--muted-foreground)" fontSize="9" textAnchor="end">VALENCE +</text>
        <text x={S / 2 + 6} y={34} fill="var(--muted-foreground)" fontSize="9">AROUSAL +</text>
        {AFFECTS.map((p, i) => {
          const cx = to(p.v)
          const cy = to(-p.a)
          const unc = 10 + (1 - Math.hypot(p.v, p.a) / 1.2) * 22
          const on = hover === i
          return (
            <g
              key={p.label}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              className="cursor-pointer"
            >
              <circle cx={cx} cy={cy} r={unc} fill="var(--primary)" opacity={on ? 0.2 : 0.07} />
              <circle cx={cx} cy={cy} r={on ? 5 : 3.5} fill={on ? 'var(--primary)' : 'var(--foreground)'} />
            </g>
          )
        })}
      </svg>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Emotion as a continuous field. Halos show model uncertainty: larger where expressions are easier to misread.
      </p>
    </figure>
  )
}

function AgreementChart() {
  return (
    <figure data-tilt="6" className="glass flex flex-col gap-5 p-5">
      <figcaption className="text-[11px] tracking-[0.3em] text-muted-foreground">LABEL AGREEMENT ACROSS CULTURES</figcaption>
      <ul className="flex flex-col gap-4">
        {AGREEMENT.map((d) => (
          <li key={d.group} className="flex flex-col gap-2">
            <div className="flex justify-between text-xs text-foreground/90">
              <span>{d.group}</span>
              <span className="text-primary">{d.value.toFixed(2)}</span>
            </div>
            <div className="h-1.5 w-full bg-border">
              <div className="h-full bg-primary" style={{ width: `${d.value * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Illustrative: the same face receives the same label less often as annotators move further from the
        dataset&apos;s cultural origin. That disagreement becomes model bias.
      </p>
    </figure>
  )
}

export function ResearchChamber({ publications }: { publications: Publication[] }) {
  const areas = ['Affective computing', 'Cross-cultural AI bias', 'Privacy-first AI']
  const [area, setArea] = useState<string | null>(null)
  const list = area ? publications.filter((p) => p.area === area) : publications

  return (
    <ChamberFrame index={2} title="Research" note="Instruments of inquiry">
      <p className="max-w-2xl font-serif text-2xl leading-snug font-light text-pretty text-foreground/90 md:text-3xl">
        Independent research into how machines perceive feeling, whose feelings they were trained on, and how to
        build that perception without surveillance.
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <Circumplex />
        <AgreementChart />
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-[11px] tracking-[0.35em] text-muted-foreground">PUBLICATIONS</h3>
          <div className="flex flex-wrap gap-2">
            {[null, ...areas].map((a) => (
              <button
                key={a ?? 'all'}
                type="button"
                aria-pressed={area === a}
                onClick={() => setArea(a)}
                className={`border px-3 py-1.5 text-[10px] tracking-[0.2em] transition-colors ${
                  area === a ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {(a ?? 'All').toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <ul className="flex flex-col border-t border-border">
          {list.map((p) => (
            <li key={p.slug} className="grid gap-3 border-b border-border py-6 md:grid-cols-[5rem_1fr_auto] md:gap-8">
              <span className="font-serif text-2xl text-muted-foreground">{p.year}</span>
              <div className="flex flex-col gap-2">
                <h4 className="font-serif text-2xl leading-snug text-foreground text-balance">{p.title}</h4>
                <p className="text-sm leading-relaxed text-muted-foreground">{p.abstract}</p>
                <p className="text-[10px] tracking-[0.25em] text-primary">
                  {p.venue.toUpperCase()} · {p.area.toUpperCase()}
                </p>
              </div>
              {p.link && (
                <a href={p.link} target="_blank" rel="noreferrer" className="self-start text-primary" aria-label={`Open ${p.title}`}>
                  <ArrowUpRight className="size-5" aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </ChamberFrame>
  )
}
