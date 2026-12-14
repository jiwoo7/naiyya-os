'use client'

import { useEffect, useRef } from 'react'
import { telemetry } from './telemetry'

const pad = (n: number, w = 2) => String(Math.floor(n)).padStart(w, '0')
const signed = (n: number) => (n >= 0 ? '+' : '-') + Math.abs(n).toFixed(2).padStart(6, '0')

// Live readout of the 3D scene plus a pointer reticle. Writes to the DOM directly
// on a timer so the React tree never re-renders for telemetry.
export function Hud({ matrix, sealed }: { matrix: boolean; sealed: boolean }) {
  const sealedRef = useRef(sealed)
  sealedRef.current = sealed
  const stats = useRef<HTMLPreElement>(null)
  const reticle = useRef<HTMLDivElement>(null)
  const coords = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const start = performance.now()
    const id = window.setInterval(() => {
      const el = stats.current
      if (!el) return
      const up = (performance.now() - start) / 1000
      const { cam } = telemetry
      el.textContent = [
        `FPS      ${telemetry.fps.toFixed(1).padStart(5, ' ')}`,
        `FRAME    ${String(telemetry.frame).padStart(7, '0')}`,
        `CAM.X    ${signed(cam.x)}`,
        `CAM.Y    ${signed(cam.y)}`,
        `CAM.Z    ${signed(cam.z)}`,
        `UPTIME   ${pad(up / 3600)}:${pad((up / 60) % 60)}:${pad(up % 60)}`,
        `SIX EYES ${'ACTIVE'.padStart(7, ' ')}`,
        `INFINITY ${(sealedRef.current ? 'SEALED' : 'ON').padStart(7, ' ')}`,
        `TARGET   ${telemetry.landmark}`,
      ].join('\n')
    }, 120)

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = reticle.current
      if (!r) return
      r.style.opacity = '1'
      r.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      if (coords.current) {
        coords.current.textContent = `${pad(e.clientX, 4)},${pad(e.clientY, 4)}`
      }
    }
    // Step aside once the visitor scrolls into the content.
    const onScroll = () => panel.current?.classList.toggle('opacity-0', window.scrollY > 120)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearInterval(id)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 hidden lg:block">
      <div className="hud-corners absolute inset-4" />
      <div ref={panel} className="absolute top-8 right-8 flex flex-col items-end gap-2 border border-border bg-background/60 px-4 py-3 backdrop-blur-md transition-opacity duration-500">
        <span className="text-[10px] tracking-[0.35em] text-primary">
          {matrix ? 'SYS.TELEMETRY · MATRIX' : 'SYS.TELEMETRY'}
          <span className="animate-blink ml-2 inline-block size-1.5 bg-primary align-middle" />
        </span>
        <pre ref={stats} className="text-right font-mono text-[10px] leading-[1.7] whitespace-pre text-muted-foreground" />
      </div>
      <div ref={reticle} className="absolute top-0 left-0 opacity-0 transition-opacity duration-500">
        <div className="hud-reticle -translate-x-1/2 -translate-y-1/2" />
        <span ref={coords} className="absolute top-3 left-4 font-mono text-[9px] tracking-[0.2em] text-primary/80" />
      </div>
    </div>
  )
}
