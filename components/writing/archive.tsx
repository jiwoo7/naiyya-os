'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { formatDate } from '@/components/os/ui'
import { type Article, readingTime } from '@/content/writing'

export function WritingArchive({ articles }: { articles: Article[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const categories = useMemo(() => [...new Set(articles.map((a) => a.category))].sort(), [articles])

  const q = query.trim().toLowerCase()
  const list = articles.filter(
    (a) => (!category || a.category === category) && (!q || `${a.title} ${a.description} ${a.category}`.toLowerCase().includes(q)),
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? 'all'}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`border px-3 py-1.5 text-[10px] tracking-[0.25em] transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                category === c ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {(c ?? 'All').toUpperCase()} <span className="opacity-60">{c ? articles.filter((a) => a.category === c).length : articles.length}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 border-b border-border pb-2 md:w-72">
          <span className="text-[10px] tracking-[0.3em] text-muted-foreground">SEARCH</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="title, theme, category"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
        </label>
      </div>
      <p aria-live="polite" className="text-[10px] tracking-[0.3em] text-muted-foreground">
        {list.length} OF {articles.length} ESSAYS
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {list.map((a) => (
          <li key={a.slug}>
            <Link
              href={`/writing/${a.slug}`}
              data-tilt="10"
              className="glass group flex h-full flex-col gap-5 p-6 transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="flex items-center justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
                <span className="text-primary">
                  {a.category.toUpperCase()}
                  {a.featured ? ' · FEATURED' : ''}
                </span>
                <span>{formatDate(a.date)}</span>
              </div>
              <h3 className="font-serif text-2xl leading-tight font-light text-balance text-foreground group-hover:text-primary md:text-3xl">{a.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{a.description}</p>
              <span className="mt-auto text-[10px] tracking-[0.3em] text-muted-foreground">
                ~{readingTime(a.words)} MIN READ · {a.words} WORDS · OPEN →
              </span>
            </Link>
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-muted-foreground">No essays match that search.</li>}
      </ul>
    </div>
  )
}
