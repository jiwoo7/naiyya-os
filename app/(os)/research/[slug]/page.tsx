import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Kicker, LinkButton, StatusBadge, formatDate } from '@/components/os/ui'
import { PixelationLab } from '@/components/research/pixelation-lab'
import { ResultsChart } from '@/components/research/results-chart'
import { getPaper, papers } from '@/content/research'

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return papers.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getPaper((await params).slug)
  if (!p) return {}
  return {
    title: p.title,
    description: p.description,
    openGraph: { type: 'article', title: p.title, description: p.description, publishedTime: p.date, authors: p.authors },
  }
}

export default async function PaperPage({ params }: Params) {
  const p = getPaper((await params).slug)
  if (!p) notFound()

  const scholarJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: p.title,
    author: p.authors.map((name) => ({ '@type': 'Person', name })),
    datePublished: p.date,
    identifier: `https://doi.org/${p.doi}`,
    license: 'https://creativecommons.org/licenses/by/4.0/',
    keywords: p.keywords.join(', '),
  }

  return (
    <article aria-labelledby="paper-title" className="animate-chamber flex flex-col gap-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(scholarJsonLd) }} />
      <header className="flex flex-col gap-5 border-b border-border pb-8">
        <Link href="/research" className="text-[10px] tracking-[0.3em] text-muted-foreground hover:text-primary">
          ← RESEARCH
        </Link>
        <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.3em] text-muted-foreground">
          <StatusBadge status={p.status} />
          <span>{p.category.toUpperCase()}</span>
        </div>
        <h1 id="paper-title" className="text-gloss max-w-5xl font-serif text-4xl leading-tight font-light text-balance md:text-6xl">
          {p.title}
        </h1>
        <dl className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['AUTHOR', p.authors.join(', ')],
            ['PUBLISHED', `${formatDate(p.date)} · Zenodo`],
            ['DOI', p.doi ?? '—'],
            ['LICENCE', p.license ?? '—'],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1 bg-background/85 p-4 backdrop-blur-md">
              <dt className="text-[10px] tracking-[0.3em] text-muted-foreground">{k}</dt>
              <dd className="text-sm text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2">
          {p.url && <LinkButton href={p.url}>DOI RECORD</LinkButton>}
          {p.pdf && <LinkButton href={p.pdf}>DOWNLOAD PDF</LinkButton>}
          {p.sourceUrl && <LinkButton href={p.sourceUrl}>ZENODO PAGE</LinkButton>}
        </div>
      </header>

      <section className="flex flex-col gap-4">
        <Kicker>ABSTRACT</Kicker>
        <p className="max-w-4xl text-base leading-relaxed text-foreground/90">{p.abstract}</p>
        <ul className="flex flex-wrap gap-2">
          {p.keywords.map((k) => (
            <li key={k} className="border border-border px-2 py-0.5 text-[9px] tracking-[0.2em] text-muted-foreground">
              {k.toUpperCase()}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        <section className="flex flex-col gap-4">
          <Kicker>RESEARCH QUESTION</Kicker>
          <p className="font-serif text-2xl leading-snug font-light text-foreground">{p.question}</p>
        </section>
        <section className="flex flex-col gap-4">
          <Kicker>MOTIVATION</Kicker>
          <p className="text-sm leading-relaxed text-foreground/90 md:text-base">{p.motivation}</p>
        </section>
      </div>

      <section className="flex flex-col gap-4">
        <Kicker>METHODOLOGY</Kicker>
        <ol className="flex max-w-4xl flex-col gap-3">
          {p.methodology?.map((m, i) => (
            <li key={m} className="grid grid-cols-[2rem_1fr] text-sm leading-relaxed text-foreground/90 md:text-base">
              <span className="text-primary">{String(i + 1).padStart(2, '0')}</span>
              {m}
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>EXPERIMENTAL SETUP</Kicker>
        <dl className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {p.setup?.map((s) => (
            <div key={s.label} data-tilt="8" className="flex flex-col gap-1 bg-background/85 p-4 backdrop-blur-md">
              <dt className="text-[10px] tracking-[0.3em] text-muted-foreground">{s.label.toUpperCase()}</dt>
              <dd className="text-sm text-foreground">{s.value}</dd>
            </div>
          ))}
        </dl>
        <PixelationLab />
      </section>

      {p.results && (
        <section className="flex flex-col gap-4">
          <Kicker>RESULTS</Kicker>
          <ul className="flex max-w-4xl flex-col gap-3">
            {p.results.summary.map((r) => (
              <li key={r} className="flex gap-3 text-sm leading-relaxed text-foreground/90 md:text-base">
                <span className="mt-2.5 size-1 shrink-0 bg-primary" aria-hidden="true" />
                {r}
              </li>
            ))}
          </ul>
          <ResultsChart table={p.results.table} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left text-xs">
              <caption className="pb-2 text-left text-[10px] tracking-[0.3em] text-muted-foreground">TABLE 3.1 · DOMINANT EMOTION PREDICTIONS</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  {['Cohort', 'Neutral ✓', 'Angry', 'Sad', 'Fear', 'Happy/Disgust/Surprise', 'Accuracy'].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-4 font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {p.results.table.map((r) => (
                  <tr key={r.cohort} className="border-b border-border">
                    <th scope="row" className="py-2 pr-4 font-normal text-foreground">
                      {r.cohort}
                    </th>
                    {[r.neutral, r.angry, r.sad, r.fear, r.other].map((v, i) => (
                      <td key={i} className="py-2 pr-4 text-foreground/90">
                        {v}
                      </td>
                    ))}
                    <td className="py-2 pr-4 text-primary">{r.accuracy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <section className="flex flex-col gap-4">
          <Kicker>LIMITATIONS · SCOPE OF THE STUDY</Kicker>
          <p className="text-xs text-muted-foreground">The paper has no separate limitations section. These are the boundaries of its setup as described.</p>
          <ul className="flex flex-col gap-2">
            {p.scope?.map((s) => (
              <li key={s} className="flex gap-3 text-sm leading-relaxed text-foreground/90">
                <span className="mt-2 size-1 shrink-0 bg-primary" aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-4">
          <Kicker>CONCLUSION & FUTURE WORK</Kicker>
          <p className="text-sm leading-relaxed text-foreground/90">{p.conclusion}</p>
          <Kicker>REFERENCES</Kicker>
          <p className="text-sm text-muted-foreground">{p.references}</p>
        </section>
      </div>
    </article>
  )
}
