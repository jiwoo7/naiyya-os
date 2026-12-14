'use client'

import { RotateCcw, SquareTerminal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CHAMBERS, type ChamberId, type OSData } from '@/lib/types'
import { ArchiveChamber } from './chambers/archive'
import { HomeChamber } from './chambers/home'
import { IdentityChamber } from './chambers/identity'
import { PantheonChamber } from './chambers/pantheon'
import { ProjectsChamber } from './chambers/projects'
import { ResearchChamber } from './chambers/research'
import { Hud } from './hud'
import { MatrixRain } from './matrix-rain'
import { RealmBackdrop } from './realm-backdrop'
import { Terminal } from './terminal'

type Props = {
  data: OSData
  onReplay: () => void
}

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

export function OSShell({ data, onReplay }: Props) {
  const [chamber, setChamber] = useState<ChamberId>('home')
  const [terminal, setTerminal] = useState(false)
  const [matrix, setMatrix] = useState(false)
  const index = CHAMBERS.findIndex((c) => c.id === chamber)
  const konami = useRef(0)

  const navigate = (id: ChamberId) => {
    setChamber(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Global hotkeys: ` or ~ toggles the terminal, 1–6 jump chambers, Konami toggles Matrix mode.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, dialog[open]')
      konami.current = e.key === KONAMI[konami.current] ? konami.current + 1 : e.key === KONAMI[0] ? 1 : 0
      if (konami.current === KONAMI.length) {
        konami.current = 0
        setMatrix((m) => !m)
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '`' || e.key === '~') {
        e.preventDefault()
        setTerminal((t) => !t)
      } else if (/^[1-6]$/.test(e.key)) {
        setChamber(CHAMBERS[Number(e.key) - 1].id)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 3D tilt with a moving glare on any element marked data-tilt.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return
    let current: HTMLElement | null = null
    const reset = (el: HTMLElement) => {
      el.removeAttribute('data-tilting')
      el.style.removeProperty('--rx')
      el.style.removeProperty('--ry')
      el.style.setProperty('--glare', '0')
    }
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tilt]') ?? null
      if (current && current !== el) reset(current)
      current = el
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      const max = Number(el.dataset.tilt) || 8
      el.setAttribute('data-tilting', '')
      el.style.setProperty('--ry', `${(x - 0.5) * max}deg`)
      el.style.setProperty('--rx', `${(0.5 - y) * max}deg`)
      el.style.setProperty('--gx', `${x * 100}%`)
      el.style.setProperty('--gy', `${y * 100}%`)
      el.style.setProperty('--glare', '1')
    }
    const onLeave = () => current && reset(current)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className={`relative isolate min-h-svh ${matrix ? 'matrix' : ''}`}>
      <RealmBackdrop chamber={index} matrix={matrix} />
      <MatrixRain active={matrix} />
      <div aria-hidden="true" className="realm-veil pointer-events-none fixed inset-0 -z-10" />
      <div aria-hidden="true" className="scanlines pointer-events-none fixed inset-0 z-50" />
      <Hud matrix={matrix} />
      <Terminal
        open={terminal}
        onClose={() => setTerminal(false)}
        data={data}
        chamber={chamber}
        onNavigate={navigate}
        onReplay={onReplay}
        onMatrix={() => setMatrix((m) => !m)}
      />

      <header className="fixed inset-x-0 top-0 z-30 border-b border-border bg-background/70 backdrop-blur-md lg:inset-y-0 lg:right-auto lg:w-64 lg:border-r lg:border-b-0">
        <div className="flex h-full flex-col gap-6 px-5 py-4 lg:py-8">
          <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-1">
            <button type="button" onClick={() => navigate('home')} className="text-sm tracking-[0.35em] text-foreground">
              NAIYYA.OS
            </button>
            <span className="hidden text-[10px] tracking-[0.3em] text-muted-foreground sm:inline">A MIND IN PROGRESS.</span>
            <button
              type="button"
              onClick={() => setTerminal((t) => !t)}
              aria-label="Open terminal"
              className="text-muted-foreground transition-colors hover:text-primary lg:hidden"
            >
              <SquareTerminal className="size-5" aria-hidden="true" />
            </button>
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
              onClick={() => setTerminal((t) => !t)}
              className="flex w-fit items-center gap-2 text-[10px] tracking-[0.3em] text-muted-foreground transition-colors hover:text-primary"
            >
              <SquareTerminal className="size-3.5" aria-hidden="true" /> TERMINAL <kbd className="text-primary">~</kbd>
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="flex w-fit items-center gap-2 text-[10px] tracking-[0.3em] text-muted-foreground transition-colors hover:text-primary"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> REPLAY ENTRY
            </button>
            <p className="text-[9px] leading-relaxed tracking-[0.25em] text-muted-foreground/70">
              <kbd className="text-primary">1–6</kbd> JUMP · ↑↑↓↓←→←→BA
            </p>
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
