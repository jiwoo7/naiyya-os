'use client'

import { useEffect, useRef, useState } from 'react'
import { projects } from '@/content/projects'
import { papers } from '@/content/research'
import { articles } from '@/content/writing'

const DURATION = 5600

// Every title on the site, streamed as the "infinite information" of the void.
const INFO = [...projects.map((p) => p.title), ...papers.map((p) => p.title), ...articles.map((a) => a.title)]
  .join(' · ')
  .toUpperCase()

// Domain Expansion: Infinite Void. The visitor is shown everything at once, then released.
export function DomainExpansion({ trigger }: { trigger: number }) {
  const [active, setActive] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!trigger) return
    setActive(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = window.setTimeout(() => setActive(false), reduced ? 2600 : DURATION)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(false)
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [trigger])

  useEffect(() => {
    if (!active) return
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const w = (c.width = window.innerWidth)
    const h = (c.height = window.innerHeight)
    const stars = Array.from({ length: 900 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random() * 40, v: 0.6 + Math.random() * 3.4 }))
    const start = performance.now()
    let raf = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const t = (now - start) / 1000
      const void_ = t > 1.05
      ctx.fillStyle = void_ ? 'rgba(2,3,8,0.32)' : 'rgba(0,0,0,0.5)'
      ctx.fillRect(0, 0, w, h)
      if (!void_) return
      const cx = w / 2
      const cy = h / 2
      const m = Math.max(w, h)
      // Light streaming out of the void's center.
      for (const s of stars) {
        const r0 = s.r
        s.r += s.v * (1 + s.r * 0.03) * 2.2
        if (s.r > m) s.r = Math.random() * 30
        const x0 = cx + Math.cos(s.a) * r0
        const y0 = cy + Math.sin(s.a) * r0
        const x1 = cx + Math.cos(s.a) * s.r
        const y1 = cy + Math.sin(s.a) * s.r
        ctx.strokeStyle = `rgba(${200 + s.v * 15},${220 + s.v * 8},255,${Math.min(1, s.r / 300)})`
        ctx.lineWidth = 1 + s.r / 600
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.stroke()
      }
      // The event horizon: a black disc rimmed with light.
      const R = Math.min(w, h) * (0.16 + Math.sin(t * 2) * 0.004)
      const g = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.9)
      g.addColorStop(0, 'rgba(255,255,255,0.95)')
      g.addColorStop(0.12, 'rgba(160,215,255,0.55)')
      g.addColorStop(1, 'rgba(60,120,255,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.9, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#000'
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active])

  if (!active) return null

  return (
    <div role="alert" aria-label="Domain expansion: Infinite Void" className="domain fixed inset-0 z-[70] overflow-hidden bg-black" onClick={() => setActive(false)}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <div aria-hidden="true" className="domain-flash absolute inset-0 bg-white" />
      <div aria-hidden="true" className="domain-info absolute inset-0 flex flex-col justify-around overflow-hidden font-mono text-[10px] leading-none whitespace-nowrap text-white/25">
        {Array.from({ length: 14 }, (_, i) => (
          <p key={i} className="domain-stream" style={{ animationDuration: `${2.2 + (i % 5) * 0.6}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }}>
            {INFO} · {INFO}
          </p>
        ))}
      </div>
      <div className="domain-sign absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
        <p className="font-serif text-6xl font-light tracking-[0.3em] text-white md:text-8xl">領域展開</p>
        <p className="text-[11px] tracking-[0.6em] text-white/70">RYŌIKI TENKAI · DOMAIN EXPANSION</p>
      </div>
      <div className="domain-title absolute inset-x-0 bottom-[12%] flex flex-col items-center gap-3 text-center">
        <p className="font-serif text-5xl font-light tracking-[0.25em] text-white md:text-7xl">無量空処</p>
        <p className="text-[11px] tracking-[0.6em] text-[#9fd8ff]">INFINITE VOID · EVERYTHING, ALL AT ONCE</p>
      </div>
      <p className="absolute right-6 bottom-6 text-[9px] tracking-[0.3em] text-white/40">ESC TO ESCAPE</p>
    </div>
  )
}
