'use client'

import { useEffect, useRef, useState } from 'react'

const BASE = 48

// A neutral face drawn with primitives (no dataset images), at FER-2013's 48×48 size.
function drawFace(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#2a2a2a'
  ctx.fillRect(0, 0, BASE, BASE)
  const g = ctx.createRadialGradient(24, 22, 4, 24, 24, 22)
  g.addColorStop(0, '#d9d9d9')
  g.addColorStop(1, '#8a8a8a')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(24, 25, 15, 19, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#3a3a3a'
  ctx.fillRect(13, 16, 8, 1.6) // brows
  ctx.fillRect(27, 16, 8, 1.6)
  ctx.fillStyle = '#f2f2f2'
  ctx.beginPath()
  ctx.ellipse(17.5, 21, 3.4, 1.8, 0, 0, Math.PI * 2)
  ctx.ellipse(30.5, 21, 3.4, 1.8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath()
  ctx.arc(17.5, 21, 1.3, 0, Math.PI * 2)
  ctx.arc(30.5, 21, 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#6a6a6a'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(24, 22)
  ctx.lineTo(22.5, 29)
  ctx.lineTo(25, 29.5)
  ctx.stroke()
  ctx.strokeStyle = '#4a4a4a'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(19, 35)
  ctx.lineTo(29, 35) // a flat, neutral mouth
  ctx.stroke()
}

// Reproduces the paper's pipeline: bilinear downscale to N×N, then nearest-neighbour back to 48×48.
export function PixelationLab() {
  const [n, setN] = useState(12)
  const orig = useRef<HTMLCanvasElement>(null)
  const small = useRef<HTMLCanvasElement>(null)
  const back = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const o = orig.current?.getContext('2d')
    const s = small.current
    const b = back.current?.getContext('2d')
    if (!o || !s || !b) return
    drawFace(o)
    s.width = s.height = n
    const sc = s.getContext('2d')!
    sc.imageSmoothingEnabled = true
    sc.imageSmoothingQuality = 'medium'
    sc.drawImage(orig.current!, 0, 0, n, n)
    b.imageSmoothingEnabled = false
    b.clearRect(0, 0, BASE, BASE)
    b.drawImage(s, 0, 0, BASE, BASE)
  }, [n])

  const removed = (1 - (n * n) / (BASE * BASE)) * 100

  return (
    <figure data-tilt="4" className="glass flex flex-col gap-5 p-5">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.3em] text-muted-foreground">
        <span>PIXELATION LAB · THE DEGRADATION PIPELINE</span>
        <span className="text-primary">{removed.toFixed(2)}% OF SPATIAL DATA REMOVED</span>
      </figcaption>
      <div className="grid grid-cols-3 items-end gap-3">
        {[
          { ref: orig, label: '48 × 48 ORIGINAL' },
          { ref: small, label: `${n} × ${n} BILINEAR` },
          { ref: back, label: '48 × 48 NEAREST' },
        ].map((c) => (
          <div key={c.label} className="flex flex-col gap-2">
            <canvas
              ref={c.ref}
              width={BASE}
              height={BASE}
              aria-hidden="true"
              className="aspect-square w-full border border-border bg-black"
              style={{ imageRendering: 'pixelated' }}
            />
            <span className="text-[9px] tracking-[0.2em] text-muted-foreground">{c.label}</span>
          </div>
        ))}
      </div>
      <label className="flex items-center gap-4 text-[10px] tracking-[0.25em] text-muted-foreground">
        <span className="shrink-0">RESOLUTION</span>
        <input
          type="range"
          min={4}
          max={48}
          step={2}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          aria-label="Downscaled resolution in pixels"
          className="w-full accent-[var(--primary)]"
        />
        <span className="w-16 shrink-0 text-right text-primary">{n}px</span>
      </label>
      <p className="text-xs leading-relaxed text-muted-foreground">
        The paper degraded every experimental image to 12×12 (93.75% removed). Slide toward 12 and watch the brow, eye and mouth
        edges turn into dark blocks: the shadows the model then reads as frowns, tight lips and widened eyes. The face here is
        drawn by code, not taken from the dataset.
      </p>
    </figure>
  )
}
