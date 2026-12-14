import type { Metadata } from 'next'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { Kicker, LinkButton } from '@/components/os/ui'
import { profile } from '@/content/profile'

export const metadata: Metadata = {
  title: 'About',
  description: 'Naiyya Thapa: high school student, independent developer and researcher from Shimla, India, working on emotion AI and HCI.',
}

const INTERESTS = ['Artificial intelligence', 'Computer science', 'Human-computer interaction', 'Entrepreneurship', 'Affective science', 'Writing']

export default function AboutPage() {
  return (
    <ChamberFrame index={1} title="About" note="The person behind the process">
      <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-5 text-base leading-relaxed text-foreground/90">
          {profile.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <dl className="mt-4 grid gap-px border border-border bg-border sm:grid-cols-2">
            {[
              ['NAME', profile.name],
              ['LOCATION', profile.location],
              ['ROLE', profile.role],
              ['EMAIL', profile.email],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 bg-background/85 p-4 backdrop-blur-md">
                <dt className="text-[10px] tracking-[0.3em] text-muted-foreground">{k}</dt>
                <dd className="text-sm text-foreground">{k === 'EMAIL' ? <a className="hover:text-primary" href={`mailto:${v}`}>{v}</a> : v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <blockquote className="glass flex flex-col gap-6 self-start border-l border-l-primary p-6 md:p-10">
          <p className="font-serif text-3xl leading-snug font-light text-balance text-foreground md:text-4xl">“{profile.quote.text}”</p>
          <footer className="text-[11px] tracking-[0.35em] text-muted-foreground">
            — NAIYYA THAPA ·{' '}
            <a href={profile.quote.source} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              SUBTLESENSE
            </a>
          </footer>
        </blockquote>
      </div>

      <section className="flex flex-col gap-5">
        <Kicker>WHERE IT STARTED</Kicker>
        <p data-tilt="4" className="glass p-6 font-serif text-xl leading-relaxed font-light text-foreground/90 md:p-8 md:text-2xl">
          {profile.origin}
          <a href={profile.originSource} target="_blank" rel="noopener noreferrer" className="mt-4 block font-mono text-[10px] tracking-[0.3em] text-primary">
            FROM THE SUBTLESENSE DEVPOST STORY ↗
          </a>
        </p>
      </section>

      <div className="grid gap-10 md:grid-cols-2">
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
        <section className="flex flex-col gap-4">
          <Kicker>INTERESTS</Kicker>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {INTERESTS.map((i) => (
              <li key={i} className="font-serif text-2xl font-light text-foreground/85 italic">
                {i}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <LinkButton href="/projects">SEE THE WORK</LinkButton>
        <LinkButton href="/research">READ THE RESEARCH</LinkButton>
        <LinkButton href="/contact">GET IN TOUCH</LinkButton>
      </div>
    </ChamberFrame>
  )
}
