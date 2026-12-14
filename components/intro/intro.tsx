'use client'

import { useEffect, useRef, useState } from 'react'
import { type IntroPhase, RECOGNITION_LINES, T, createIntroScene, phaseAt } from './intro-scene'

const CAPTIONS: Record<IntroPhase, string> = {
  void: 'I — THE VOID',
  cube: 'II — THE CUBIC STONE · 獄門疆',
  fall: 'III — THE FALL',
  realm: 'IV — THE PRISM REALM',
  eyes: 'V — THE EYES · 六眼',
  recognition: 'VI — RECOGNITION',
  transition: 'VII — GATE OPEN',
  shatter: 'VII — GATE OPEN',
}

type Props = {
  onReveal: () => void
  onComplete: () => void
}

export function Intro({ onReveal, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<ReturnType<typeof createIntroScene> | null>(null)
  const callbacks = useRef({ onReveal, onComplete })
  callbacks.current = { onReveal, onComplete }

  const [phase, setPhase] = useState<IntroPhase>('void')
  const [lines, setLines] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let lastPhase: IntroPhase = 'void'
    let lastLines = 0
    let lastProgress = 0
    try {
      sceneRef.current = createIntroScene(canvas, {
        onTime: (t) => {
          const p = phaseAt(t)
          if (p !== lastPhase) {
            lastPhase = p
            setPhase(p)
          }
          const l = RECOGNITION_LINES.filter((line) => t >= line.at).length
          if (l !== lastLines) {
            lastLines = l
            setLines(l)
          }
          const pr = Math.round(Math.min(1, t / T.shatter) * 100)
          if (pr !== lastProgress) {
            lastProgress = pr
            setProgress(pr)
          }
        },
        onReveal: () => callbacks.current.onReveal(),
        onComplete: () => callbacks.current.onComplete(),
      })
    } catch {
      callbacks.current.onReveal()
      callbacks.current.onComplete()
    }
    return () => {
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  const hudHidden = phase === 'shatter'
  const showLines = phase === 'recognition'

  return (
    <div className="fixed inset-0 z-50 cursor-crosshair" aria-label="Cinematic introduction">
      <canvas ref={canvasRef} className="block size-full" aria-hidden="true" />

      <div
        className={`pointer-events-none absolute inset-0 flex flex-col justify-between p-5 transition-opacity duration-500 md:p-8 ${hudHidden ? 'opacity-0' : 'opacity-100'}`}
      >
        <div className="flex items-start justify-between text-[11px] tracking-[0.3em] text-muted-foreground">
          <span>NAIYYA.OS</span>
          <span className="hidden sm:inline">{CAPTIONS[phase]}</span>
        </div>

        <div className="flex flex-col items-center gap-3" aria-live="polite">
          {showLines &&
            RECOGNITION_LINES.slice(0, lines).map((line, i) => (
              <p
                key={line.text}
                className={`animate-rise text-center font-mono text-sm tracking-[0.45em] md:text-base ${
                  i === 2 ? 'text-primary' : 'text-foreground'
                }`}
              >
                {line.text}
              </p>
            ))}
        </div>

        <div className="flex items-end justify-between gap-6 text-[11px] tracking-[0.3em] text-muted-foreground">
          <div className="flex w-40 flex-col gap-2">
            <span>{progress.toString().padStart(3, '0')}%</span>
            <span className="block h-px w-full bg-border">
              <span className="block h-px bg-primary" style={{ width: `${progress}%` }} />
            </span>
          </div>
          <span className="hidden md:inline md:pr-44">MOVE YOUR CURSOR. SOMETHING IS WATCHING.</span>
        </div>
      </div>

      {!hudHidden && phase !== 'transition' && (
        <button
          type="button"
          onClick={() => sceneRef.current?.skip()}
          className="absolute right-5 bottom-16 border border-border px-4 py-2 text-[11px] tracking-[0.3em] text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary md:right-8 md:bottom-8"
        >
          SKIP INTRO
        </button>
      )}
    </div>
  )
}
