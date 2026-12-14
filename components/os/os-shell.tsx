'use client'

import { RotateCcw, SquareTerminal } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { CHAMBERS, chamberIndex } from '@/lib/chambers'
import { DomainExpansion } from './domain-expansion'
import { Hud } from './hud'
import { MatrixRain } from './matrix-rain'
import { RealmBackdrop } from './realm-backdrop'
import { Terminal } from './terminal'

type Props = {
  children: React.ReactNode
  revealed: boolean
  onReplay: () => void
}

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
// The Prison Realm seals its target once one minute has passed in their mind.
const SEAL_AFTER_MS = 60_000

export function OSShell({ children, revealed, onReplay }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const index = chamberIndex(pathname)
  const chamber = CHAMBERS[index]
  const [terminal, setTerminal] = useState(false)
  const [matrix, setMatrix] = useState(false)
  const [domain, setDomain] = useState(0)
  const [sealed, setSealed] = useState(false)
  const konami = useRef(0)

  const go = (href: string) => {
    router.push(href)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Global hotkeys: ` or ~ toggles the terminal, 1–9 and 0 jump chambers, Konami expands the domain.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, select, dialog[open]')
      konami.current = e.key === KONAMI[konami.current] ? konami.current + 1 : e.key === KONAMI[0] ? 1 : 0
      if (konami.current === KONAMI.length) {
        konami.current = 0
        setDomain((d) => d + 1)
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '`' || e.key === '~') {
        e.preventDefault()
        setTerminal((t) => !t)
      } else if (/^[0-9]$/.test(e.key)) {
        const c = CHAMBERS[e.key === '0' ? 9 : Number(e.key) - 1]
        router.push(c.href)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [router])

  // Keep the active chamber visible in the horizontally scrolling mobile nav.
  useEffect(() => {
    document.querySelector('nav[aria-label="Chambers"] [aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [pathname])

  // Prison Realm: linger on the threshold for a minute and the cube opens its eyes.
  useEffect(() => {
    if (!revealed || index !== 0 || sealed) return
    const id = window.setTimeout(() => setSealed(true), SEAL_AFTER_MS)
    return () => window.clearTimeout(id)
  }, [revealed, index, sealed])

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
      <a
        href="#main"
        className="fixed top-2 left-2 z-[60] -translate-y-20 border border-primary bg-background px-4 py-2 text-xs tracking-[0.25em] text-primary focus:translate-y-0"
      >
        SKIP TO CONTENT
      </a>
      {revealed && <RealmBackdrop chamber={index} matrix={matrix} sealed={sealed} />}
      <MatrixRain active={matrix} />
      <div
        aria-hidden="true"
        className={`realm-veil pointer-events-none fixed inset-0 -z-10 transition-opacity duration-700 ${pathname.split('/').filter(Boolean).length > 1 ? 'realm-veil-deep' : ''}`}
      />
      <div aria-hidden="true" className="scanlines pointer-events-none fixed inset-0 z-50" />
      <Hud matrix={matrix} sealed={sealed} />
      <DomainExpansion trigger={domain} />
      <Terminal
        open={terminal}
        onClose={() => setTerminal(false)}
        pathname={pathname}
        onNavigate={go}
        onReplay={onReplay}
        onMatrix={() => setMatrix((m) => !m)}
        onDomain={() => setDomain((d) => d + 1)}
        onSeal={() => {
          go('/')
          setSealed(true)
        }}
      />
      {sealed && index === 0 && (
        <p
          role="status"
          className="animate-rise fixed bottom-6 left-1/2 z-30 -translate-x-1/2 border border-primary/50 bg-background/80 px-5 py-3 text-center text-[10px] tracking-[0.3em] text-primary backdrop-blur-md lg:left-[calc(50%+8rem)]"
        >
          ONE MINUTE HAS PASSED IN YOUR MIND · 獄門疆 · PRISON REALM: SEALED
        </p>
      )}

      <header className="fixed inset-x-0 top-0 z-30 border-b border-border bg-background/70 backdrop-blur-md lg:inset-y-0 lg:right-auto lg:w-64 lg:border-r lg:border-b-0">
        <div className="flex h-full flex-col gap-4 px-5 py-4 lg:gap-6 lg:py-8">
          <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-1">
            <Link href="/" className="text-sm tracking-[0.35em] text-foreground">
              NAIYYA.OS
            </Link>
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
                const active = i === index
                return (
                  <li key={c.id}>
                    <Link
                      href={c.href}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex w-full items-center gap-3 py-2 pr-3 text-left whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-primary lg:py-2 ${
                        active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <span className="text-[10px]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="hidden h-px w-4 bg-current transition-all group-hover:w-8 lg:block" aria-hidden="true" />
                      <span className="text-[11px] tracking-[0.25em]">{c.label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="mt-auto hidden flex-col gap-3 lg:flex">
            <p className="text-[10px] leading-relaxed tracking-[0.2em] text-muted-foreground">
              {'CHAMBER '}
              {String(index + 1).padStart(2, '0')}
              {' / 10'}
              <br />
              {chamber.note.toUpperCase()}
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
              <kbd className="text-primary">1–0</kbd> JUMP · ↑↑↓↓←→←→BA
            </p>
          </div>
        </div>
      </header>

      <main id="main" className="px-5 pt-36 pb-24 lg:ml-64 lg:px-16 lg:pt-16">
        <div key={`${pathname}-${revealed}`} className="mx-auto max-w-6xl">
          {children}
        </div>
      </main>
    </div>
  )
}
