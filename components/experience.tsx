'use client'

import { useState, useSyncExternalStore } from 'react'
import type { OSData } from '@/lib/types'
import { Intro } from './intro/intro'
import { OSShell } from './os/os-shell'

const QUERY = '(prefers-reduced-motion: reduce)'
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

type Stage = 'intro' | 'revealed' | 'done'

export function Experience({ data }: { data: OSData }) {
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
  const [stage, setStage] = useState<Stage>('intro')
  const [run, setRun] = useState(0)

  const showIntro = !reducedMotion && stage !== 'done'
  const showOS = reducedMotion || stage !== 'intro'

  return (
    <>
      {showOS && <OSShell key={`os-${run}`} data={data} onReplay={() => { setStage('intro'); setRun((r) => r + 1) }} />}
      {showIntro && (
        <Intro
          key={`intro-${run}`}
          onReveal={() => setStage('revealed')}
          onComplete={() => setStage('done')}
        />
      )}
    </>
  )
}
