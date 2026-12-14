import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import type { Status, Verification } from '@/content/types'

const STATUS: Record<Status, { label: string; cls: string }> = {
  live: { label: 'LIVE', cls: 'border-emerald-400/50 text-emerald-300' },
  published: { label: 'PUBLISHED', cls: 'border-primary/60 text-primary' },
  completed: { label: 'COMPLETED', cls: 'border-primary/60 text-primary' },
  'in-progress': { label: 'IN PROGRESS', cls: 'border-amber-300/50 text-amber-200' },
  submitted: { label: 'SUBMITTED · NOT PUBLISHED', cls: 'border-amber-300/50 text-amber-200' },
  proposed: { label: 'PROPOSED', cls: 'border-violet-300/50 text-violet-200' },
  pending: { label: 'DETAILS PENDING', cls: 'border-border text-muted-foreground' },
}

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS[status]
  return <span className={`inline-block border px-2 py-0.5 text-[9px] tracking-[0.25em] whitespace-nowrap ${s.cls}`}>{s.label}</span>
}

const VERIFY: Record<Verification, { label: string; cls: string; title: string }> = {
  verified: { label: '✓ VERIFIED', cls: 'border-emerald-400/50 text-emerald-300', title: 'Confirmed by a public source, linked here.' },
  'self-reported': { label: 'SELF-REPORTED', cls: 'border-border text-muted-foreground', title: 'Provided by Naiyya; no public source yet.' },
  conflicting: { label: '⚠ SOURCES DIFFER', cls: 'border-amber-300/50 text-amber-200', title: 'Public sources give different figures.' },
}

export function VerifyBadge({ v }: { v: Verification }) {
  const s = VERIFY[v]
  return (
    <span title={s.title} className={`inline-block border px-2 py-0.5 text-[9px] tracking-[0.25em] whitespace-nowrap ${s.cls}`}>
      {s.label}
    </span>
  )
}

// Internal paths use client navigation; everything else opens in a new tab.
export function SmartLink({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) {
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }
  const external = href.startsWith('http')
  return (
    <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  )
}

export function LinkButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <SmartLink
      href={href}
      className="inline-flex w-fit items-center gap-2 border border-primary/70 px-3 py-1.5 text-[10px] tracking-[0.25em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-primary"
    >
      {children}
      {!href.startsWith('/') && <ArrowUpRight className="size-3.5" aria-hidden="true" />}
    </SmartLink>
  )
}

export function Kicker({ children }: { children: React.ReactNode }) {
  return <h2 className="border-b border-border pb-3 text-[11px] tracking-[0.35em] text-muted-foreground">{children}</h2>
}

export function formatDate(d?: string) {
  if (!d) return 'Date not provided'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return d
  return new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
