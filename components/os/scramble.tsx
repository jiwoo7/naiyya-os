'use client'

import { useEffect, useState } from 'react'

const NOISE = '!<>-_\\/[]{}=+*^?#01アカサタナ'

// Decodes `text` from random glyphs on mount and again on hover.
export function Scramble({ text, delay = 0 }: { text: string; delay?: number }) {
  const [out, setOut] = useState(text)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let id = 0
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        frame++
        const solved = Math.floor(frame / 3)
        setOut(
          text
            .split('')
            .map((c, i) => (i < solved || c === ' ' ? c : NOISE[(Math.random() * NOISE.length) | 0]))
            .join(''),
        )
        if (solved >= text.length) window.clearInterval(id)
      }, 40)
    }, delay)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(id)
    }
  }, [text, delay, run])

  return (
    <span onPointerEnter={() => setRun((r) => r + 1)} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  )
}
