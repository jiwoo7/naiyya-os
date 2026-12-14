'use client'

import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Writing } from '@/lib/types'
import { ChamberFrame } from '../chamber-frame'

function formatDate(d?: string) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export function ArchiveChamber({ writings }: { writings: Writing[] }) {
  const kinds = Array.from(new Set(writings.map((w) => w.kind)))
  const [kind, setKind] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Writing | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const q = query.trim().toLowerCase()
  const list = writings.filter(
    (w) =>
      (!kind || w.kind === kind) &&
      (!q || w.title.toLowerCase().includes(q) || w.description.toLowerCase().includes(q) || w.tags.some((t) => t.toLowerCase().includes(q))),
  )

  return (
    <ChamberFrame index={3} title="Archive" note="The written record">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {[null, ...kinds].map((k) => (
            <button
              key={k ?? 'all'}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`border px-3 py-1.5 text-[10px] tracking-[0.25em] transition-colors ${
                kind === k ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {(k ?? 'All').toUpperCase()}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 border-b border-border pb-2 md:w-72">
          <span className="text-[10px] tracking-[0.3em] text-muted-foreground">SEARCH</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="title, theme, tag"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
        </label>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {list.map((w) => (
          <li key={w.slug}>
            <button
              type="button"
              onClick={() => setOpen(w)}
              data-tilt="10"
              className="glass group flex h-full w-full flex-col gap-6 p-6 text-left transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="flex items-center justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
                <span className="text-primary">{w.kind.toUpperCase()}</span>
                <span>{formatDate(w.date)}</span>
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="font-serif text-3xl leading-tight font-light text-foreground text-balance group-hover:text-primary">
                  {w.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{w.description}</p>
              </div>
              <span className="mt-auto text-[10px] tracking-[0.3em] text-muted-foreground">
                {w.readingTime} MIN READ · OPEN →
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-muted-foreground">No entries match that search.</li>}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        aria-labelledby="reader-title"
        className="m-auto max-h-[88svh] w-[min(46rem,92vw)] overflow-y-auto border border-border bg-card p-0 text-foreground backdrop:bg-background/80 backdrop:backdrop-blur-sm"
      >
        {open && (
          <article className="flex flex-col gap-6 p-6 md:p-10">
            <div className="flex items-center justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
              <span className="text-primary">
                {open.kind.toUpperCase()} · {formatDate(open.date)}
              </span>
              <button type="button" onClick={() => setOpen(null)} aria-label="Close reader" className="text-muted-foreground hover:text-foreground">
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <h3 id="reader-title" className="font-serif text-4xl leading-tight font-light text-balance md:text-5xl">
              {open.title}
            </h3>
            <div className="reader-content text-base" dangerouslySetInnerHTML={{ __html: open.html }} />
          </article>
        )}
      </dialog>
    </ChamberFrame>
  )
}
