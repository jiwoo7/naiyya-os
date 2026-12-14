import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Kicker, LinkButton, formatDate } from '@/components/os/ui'
import { articles, getArticle, readingTime } from '@/content/writing'

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const a = getArticle((await params).slug)
  if (!a) return {}
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: a.url },
    openGraph: { type: 'article', title: a.title, description: a.description, publishedTime: a.date },
  }
}

export default async function ArticlePage({ params }: Params) {
  const a = getArticle((await params).slug)
  if (!a) notFound()
  const i = articles.indexOf(a)
  const newer = articles[i - 1]
  const older = articles[i + 1]
  const related = articles.filter((x) => x.category === a.category && x.slug !== a.slug).slice(0, 3)

  return (
    <article aria-labelledby="article-title" className="animate-chamber flex flex-col gap-10">
      <header className="flex flex-col gap-5 border-b border-border pb-8">
        <Link href="/writing" className="text-[10px] tracking-[0.3em] text-muted-foreground hover:text-primary">
          ← WRITING
        </Link>
        <p className="text-[10px] tracking-[0.3em] text-primary">
          {a.category.toUpperCase()} · {formatDate(a.date).toUpperCase()} · ~{readingTime(a.words)} MIN READ · {a.words} WORDS
        </p>
        <h1 id="article-title" className="text-gloss max-w-4xl font-serif text-5xl leading-tight font-light text-balance md:text-7xl">
          {a.title}
        </h1>
        <p className="max-w-3xl font-serif text-2xl leading-snug font-light text-foreground/85 italic">{a.description}</p>
        <LinkButton href={a.url!}>READ THE FULL ESSAY ON SUBSTACK</LinkButton>
        <p className="text-xs text-muted-foreground">
          The full text lives on Substack, its canonical home. Reading time is estimated at 230 words per minute.
        </p>
      </header>

      {related.length > 0 && (
        <section className="flex flex-col gap-4">
          <Kicker>MORE IN {a.category.toUpperCase()}</Kicker>
          <ul className="flex flex-col">
            {related.map((r) => (
              <li key={r.slug} className="border-b border-border">
                <Link href={`/writing/${r.slug}`} className="group flex items-baseline justify-between gap-4 py-3">
                  <span className="font-serif text-xl text-foreground group-hover:text-primary">{r.title}</span>
                  <span className="shrink-0 text-[10px] tracking-[0.2em] text-muted-foreground">{formatDate(r.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Adjacent essays" className="grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
        {newer ? (
          <Link href={`/writing/${newer.slug}`} className="group flex flex-col gap-1">
            <span className="text-[10px] tracking-[0.3em] text-muted-foreground">← NEWER</span>
            <span className="font-serif text-lg text-foreground group-hover:text-primary">{newer.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {older && (
          <Link href={`/writing/${older.slug}`} className="group flex flex-col gap-1 sm:text-right">
            <span className="text-[10px] tracking-[0.3em] text-muted-foreground">OLDER →</span>
            <span className="font-serif text-lg text-foreground group-hover:text-primary">{older.title}</span>
          </Link>
        )}
      </nav>
    </article>
  )
}
