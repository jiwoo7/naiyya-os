'use client'

import { useState } from 'react'
import type { Paper } from '@/content/research'

const SERIES = [
  { key: 'neutral', label: 'Neutral (correct)', color: '#6cc4ff' },
  { key: 'sad', label: 'Sad', color: '#8b7bff' },
  { key: 'fear', label: 'Fear', color: '#c06cff' },
  { key: 'angry', label: 'Angry', color: '#ff5c7a' },
  { key: 'other', label: 'Happy / Disgust / Surprise', color: '#56657d' },
] as const

type Row = NonNullable<Paper['results']>['table'][number]

// Stacked bars of the paper's Table 3.1. "Errors only" re-bases each bar on misclassified images.
export function ResultsChart({ table }: { table: Row[] }) {
  const [errorsOnly, setErrorsOnly] = useState(false)
  const [hover, setHover] = useState<string | null>(null)
  const series: readonly (typeof SERIES)[number][] = errorsOnly ? SERIES.slice(1) : SERIES

  return (
    <figure data-tilt="4" className="glass flex flex-col gap-5 p-5">
      <figcaption className="flex flex-wrap items-center justify-between gap-3 text-[11px] tracking-[0.3em] text-muted-foreground">
        <span>PREDICTED LABEL FOR 200 NEUTRAL FACES PER COHORT</span>
        <span role="group" aria-label="Chart base" className="flex gap-1">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={errorsOnly === v}
              onClick={() => setErrorsOnly(v)}
              className={`border px-2 py-1 text-[9px] tracking-[0.2em] ${errorsOnly === v ? 'border-primary text-primary' : 'border-border hover:text-foreground'}`}
            >
              {v ? 'ERRORS ONLY' : 'ALL IMAGES'}
            </button>
          ))}
        </span>
      </figcaption>
      <div className="flex flex-col gap-5">
        {table.map((row) => {
          const total = series.reduce((sum: number, s) => sum + row[s.key], 0)
          return (
            <div key={row.cohort} className="flex flex-col gap-2">
              <div className="flex justify-between text-xs text-foreground/90">
                <span>{row.cohort}</span>
                <span className="text-primary">accuracy {row.accuracy}</span>
              </div>
              <div className="flex h-9 w-full overflow-hidden border border-border">
                {series.map((s) => {
                  const v = row[s.key]
                  const pct = (v / total) * 100
                  const on = hover === s.key
                  return (
                    <div
                      key={s.key}
                      onPointerEnter={() => setHover(s.key)}
                      onPointerLeave={() => setHover(null)}
                      title={`${s.label}: ${v} (${pct.toFixed(1)}%)`}
                      className="flex items-center justify-center overflow-hidden text-[10px] font-medium text-background transition-[width,opacity] duration-500"
                      style={{ width: `${pct}%`, background: s.color, opacity: hover && !on ? 0.35 : 1 }}
                    >
                      {pct >= 8 ? `${pct.toFixed(0)}%` : ''}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {series.map((s) => (
          <li
            key={s.key}
            onPointerEnter={() => setHover(s.key)}
            onPointerLeave={() => setHover(null)}
            className="flex items-center gap-2 text-[10px] tracking-[0.15em] text-muted-foreground"
          >
            <span className="size-2.5" style={{ background: s.color }} aria-hidden="true" />
            {s.label}: {table.map((r) => r[s.key]).join(' → ')}
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Counts from Table 3.1 of the paper. With errors only, Sad, Fear and Angry make up 77.7% of the degraded cohort’s mistakes.
      </p>
    </figure>
  )
}
