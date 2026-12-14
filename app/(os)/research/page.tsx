import type { Metadata } from 'next'
import Link from 'next/link'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { Kicker, LinkButton, StatusBadge, formatDate } from '@/components/os/ui'
import { PixelationLab } from '@/components/research/pixelation-lab'
import { ResultsChart } from '@/components/research/results-chart'
import { profile } from '@/content/profile'
import { manuscripts, papers, researchExperience } from '@/content/research'

export const metadata: Metadata = {
  title: 'Research',
  description: 'Independent research by Naiyya Thapa on bias in facial emotion recognition, including a DOI-registered audit of negative affect skew.',
}

export default function ResearchPage() {
  const paper = papers[0]
  return (
    <ChamberFrame index={3} title="Research" note="Instruments of inquiry">
      <p className="max-w-3xl font-serif text-2xl leading-snug font-light text-balance text-foreground md:text-3xl">
        Where do emotion-recognition systems fail the people they read, and who carries the cost?
      </p>

      <section className="flex flex-col gap-4">
        <Kicker>RESEARCH AREAS</Kicker>
        <ul className="flex flex-wrap gap-2">
          {profile.researchAreas.map((a) => (
            <li key={a} className="border border-border bg-background/60 px-3 py-1.5 text-xs text-foreground/90">
              {a}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-5">
        <Kicker>FEATURED PUBLICATION</Kicker>
        <Link href={`/research/${paper.slug}`} data-tilt="4" className="glass group flex flex-col gap-4 p-6 hover:border-primary/60 md:p-8">
          <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.3em] text-muted-foreground">
            <StatusBadge status={paper.status} />
            <span>ZENODO · {formatDate(paper.date).toUpperCase()} · DOI {paper.doi}</span>
          </div>
          <h2 className="font-serif text-3xl leading-tight font-light text-balance text-foreground group-hover:text-primary md:text-4xl">
            {paper.title}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{paper.description}</p>
          <span className="text-[10px] tracking-[0.3em] text-primary">READ THE FULL BREAKDOWN →</span>
        </Link>
        <div className="grid gap-6 lg:grid-cols-2">
          <PixelationLab />
          {paper.results && <ResultsChart table={paper.results.table} />}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>SUBMITTED MANUSCRIPTS</Kicker>
        {manuscripts.map((m) => (
          <div key={m.slug} className="flex flex-col gap-3 border border-border bg-background/70 p-5 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.3em] text-muted-foreground">
              <StatusBadge status={m.status} />
              <span>
                {m.venue.toUpperCase()} · {m.reference}
              </span>
            </div>
            <h3 className="font-serif text-2xl text-foreground">{m.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{m.note}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <Kicker>RESEARCH EXPERIENCE · {researchExperience.title.toUpperCase()}</Kicker>
        <div className="flex max-w-3xl flex-col gap-4 text-base leading-relaxed text-foreground/90">
          {researchExperience.body.map((b) => (
            <p key={b}>{b}</p>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/writing">ESSAYS ON EMOTION AI</LinkButton>
          <LinkButton href="/projects/subtlesense">SUBTLESENSE</LinkButton>
        </div>
      </section>
    </ChamberFrame>
  )
}
