'use client'

import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { CHAMBERS, type ChamberId, type OSData } from '@/lib/types'
import { ArchiveChamber } from './chambers/archive'
import { HomeChamber } from './chambers/home'
import { IdentityChamber } from './chambers/identity'
import { PantheonChamber } from './chambers/pantheon'
import { ProjectsChamber } from './chambers/projects'
import { ResearchChamber } from './chambers/research'
import { RealmBackdrop } from './realm-backdrop'

type Props = {
  data: OSData
  onReplay: () => void
}

export function OSShell({ data, onReplay }: Props) {
  const [chamber, setChamber] = useState<ChamberId>('home')
  const index = CHAMBERS.findIndex((c) => c.id === chamber)

  const navigate = (id: ChamberId) => {
    setChamber(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="relative min-h-svh">
      <RealmBackdrop chamber={index} />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-background/40" />

      <header className="fixed inset-x-0 top-0 z-30 border-b border-border bg-background/70 backdrop-blur-md lg:inset-y-0 lg:right-auto lg:w-64 lg:border-r lg:border-b-0">
        <div className="flex h-full flex-col gap-6 px-5 py-4 lg:py-8">
          <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-1">
            <button type="button" onClick={() => navigate('home')} className="text-sm tracking-[0.35em] text-foreground">
              NAIYYA.OS
            </button>
            <span className="text-[10px] tracking-[0.3em] text-muted-foreground">A MIND IN PROGRESS.</span>
          </div>
          <nav aria-label="Chambers" className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0">
            <ul className="flex gap-1 lg:flex-col lg:gap-0">
              {CHAMBERS.map((c, i) => {
                const active = c.id === chamber
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => navigate(c.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex w-full items-center gap-3 py-2 pr-3 text-left whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-primary lg:py-3 ${
                        active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <span className="text-[10px]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="hidden h-px w-4 bg-current transition-all group-hover:w-8 lg:block" aria-hidden="true" />
                      <span className="text-[11px] tracking-[0.25em]">{c.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="mt-auto hidden flex-col gap-4 lg:flex">
            <p className="text-[10px] leading-relaxed tracking-[0.2em] text-muted-foreground">
              {'CHAMBER '}
              {String(index + 1).padStart(2, '0')}
              {' / 06'}
              <br />
              {CHAMBERS[index].note.toUpperCase()}
            </p>
            <button
              type="button"
              onClick={onReplay}
              className="flex w-fit items-center gap-2 text-[10px] tracking-[0.3em] text-muted-foreground transition-colors hover:text-primary"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> REPLAY ENTRY
            </button>
          </div>
        </div>
      </header>

      <main className="px-5 pt-32 pb-24 lg:ml-64 lg:px-16 lg:pt-16">
        <div key={chamber} className="mx-auto max-w-6xl">
          {chamber === 'home' && <HomeChamber data={data} onNavigate={navigate} />}
          {chamber === 'projects' && <ProjectsChamber projects={data.projects} />}
          {chamber === 'research' && <ResearchChamber publications={data.publications} />}
          {chamber === 'archive' && <ArchiveChamber writings={data.writings} />}
          {chamber === 'identity' && <IdentityChamber milestones={data.milestones} />}
          {chamber === 'pantheon' && <PantheonChamber />}
        </div>
      </main>
    </div>
  )
}
