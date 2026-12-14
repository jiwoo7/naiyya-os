import type { Metadata } from 'next'
import Link from 'next/link'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { Kicker, LinkButton, formatDate } from '@/components/os/ui'
import { WritingArchive } from '@/components/writing/archive'
import { papers } from '@/content/research'
import { articles, book, readingTime, substack } from '@/content/writing'

export const metadata: Metadata = {
  title: 'Publications & Writing',
  description: 'Essays by Naiyya Thapa on emotion AI, neuroscience and growing up, published on Substack, plus research publications.',
}

export default function WritingPage() {
  const featured = articles.filter((a) => a.featured)
  return (
    <ChamberFrame index={4} title="Publications & Writing" note="The written record">
      <div className="flex flex-wrap items-center gap-4">
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Every essay published on Substack, retrieved from the Substack archive. Each opens on its own page with a link to the
          original.
        </p>
        <LinkButton href={substack.home}>SUBSTACK</LinkButton>
        <LinkButton href={substack.archive}>FULL ARCHIVE</LinkButton>
      </div>

      <section className="flex flex-col gap-4">
        <Kicker>FEATURED ESSAYS</Kicker>
        <ul className="grid gap-4 md:grid-cols-2">
          {featured.map((a) => (
            <li key={a.slug}>
              <Link href={`/writing/${a.slug}`} data-tilt="6" className="glass group flex h-full flex-col gap-4 p-7 hover:border-primary/60">
                <span className="text-[10px] tracking-[0.3em] text-primary">
                  {a.category.toUpperCase()} · {formatDate(a.date).toUpperCase()} · ~{readingTime(a.words)} MIN
                </span>
                <h2 className="font-serif text-3xl leading-tight font-light text-foreground group-hover:text-primary md:text-4xl">{a.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{a.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>ESSAY ARCHIVE</Kicker>
        <WritingArchive articles={articles} />
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>RESEARCH PUBLICATIONS</Kicker>
        {papers.map((p) => (
          <Link key={p.slug} href={`/research/${p.slug}`} className="group flex flex-col gap-2 border-b border-border pb-4">
            <span className="text-[10px] tracking-[0.3em] text-muted-foreground">
              ZENODO · {formatDate(p.date).toUpperCase()} · DOI {p.doi}
            </span>
            <span className="font-serif text-2xl text-foreground group-hover:text-primary">{p.title}</span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>PUBLISHED BOOK</Kicker>
        {book ? (
          <a href={book.url} target="_blank" rel="noopener noreferrer" className="glass flex flex-col gap-2 p-6">
            <span className="font-serif text-3xl text-foreground">{book.title}</span>
            <span className="text-sm text-muted-foreground">{book.description}</span>
          </a>
        ) : (
          <p className="border border-dashed border-border p-6 text-sm leading-relaxed text-muted-foreground">
            Naiyya is a published author. The book’s title, cover and publication details could not be found in public sources yet,
            so they are not shown here rather than guessed.
          </p>
        )}
      </section>
    </ChamberFrame>
  )
}
