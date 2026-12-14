import { ArrowUpRight, Mail } from 'lucide-react'
import type { Metadata } from 'next'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { profile, socials } from '@/content/profile'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact Naiyya Thapa by email, or find her on GitHub, LinkedIn, Devpost and Substack.',
}

export default function ContactPage() {
  return (
    <ChamberFrame index={9} title="Contact" note="Open a channel">
      <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
        Open to research opportunities, internships, entrepreneurship programmes and technical collaborations.
      </p>
      <a
        href={`mailto:${profile.email}`}
        data-tilt="6"
        className="glass group flex flex-col gap-3 p-8 hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary md:p-10"
      >
        <span className="flex items-center gap-2 text-[10px] tracking-[0.3em] text-primary">
          <Mail className="size-3.5" aria-hidden="true" /> EMAIL
        </span>
        <span className="font-serif text-3xl font-light break-all text-foreground group-hover:text-primary md:text-6xl">{profile.email}</span>
      </a>
      <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {socials
          .filter((s) => s.label !== 'Email')
          .map((s) => (
            <li key={s.label}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-2 bg-background/85 p-6 backdrop-blur-md transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="flex items-center justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
                  {s.label.toUpperCase()} <ArrowUpRight className="size-4 group-hover:text-primary" aria-hidden="true" />
                </span>
                <span className="font-serif text-xl text-foreground group-hover:text-primary">{s.handle}</span>
              </a>
            </li>
          ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        {profile.cv ? (
          <a href={profile.cv} download className="text-primary hover:underline">
            Download CV
          </a>
        ) : (
          'A CV is available on request by email.'
        )}
      </p>
      <p className="text-[10px] tracking-[0.3em] text-muted-foreground">六眼 · THE SIX EYES SEE YOU. THEY ARE JUST HAPPY YOU CAME.</p>
    </ChamberFrame>
  )
}
