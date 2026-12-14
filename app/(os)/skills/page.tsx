import type { Metadata } from 'next'
import { ChamberFrame } from '@/components/os/chamber-frame'
import { SmartLink } from '@/components/os/ui'
import { skills } from '@/content/skills'

export const metadata: Metadata = {
  title: 'Skills & Technologies',
  description: 'Naiyya Thapa’s skills in programming, development, AI and research, each linked to the work that uses it.',
}

export default function SkillsPage() {
  return (
    <ChamberFrame index={7} title="Skills & Technologies" note="Techniques, with receipts">
      <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
        Only skills backed by real work are listed, and each one links to where it was used.
      </p>
      <div className="grid gap-8 lg:grid-cols-2">
        {skills.map((group) => (
          <section key={group.category} data-tilt="4" className="glass flex flex-col gap-4 p-6">
            <h2 className="text-[11px] tracking-[0.35em] text-primary">{group.category.toUpperCase()}</h2>
            <ul className="flex flex-col">
              {group.items.map((s) => (
                <li key={s.name} className="border-b border-border last:border-b-0">
                  <SmartLink href={s.href ?? '#'} className="group grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
                    <span className="font-serif text-xl text-foreground group-hover:text-primary">{s.name}</span>
                    <span className="text-xs leading-relaxed text-muted-foreground sm:pt-1.5">{s.evidence} →</span>
                  </SmartLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="text-[10px] tracking-[0.3em] text-muted-foreground">
        THE HOLLOW PURPLE BEHIND THIS PAGE: TWO TECHNIQUES COMBINED INTO SOMETHING NEITHER COULD DO ALONE.
      </p>
    </ChamberFrame>
  )
}
