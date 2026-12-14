'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'
import { Intro } from './intro/intro'
import { OSShell } from './os/os-shell'

const QUERY = '(prefers-reduced-motion: reduce)'
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

type Stage = 'intro' | 'revealed' | 'done'

// Page content always renders (and is server-rendered for search engines). The Prism Realm
// opening plays over it only when a visit starts on the home page.
export function Experience({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
  const [stage, setStage] = useState<Stage>(pathname === '/' ? 'intro' : 'done')
  const [run, setRun] = useState(0)

  const showIntro = !reducedMotion && stage !== 'done'
  const revealed = reducedMotion || stage !== 'intro'

  const replay = () => {
    router.push('/')
    setStage('intro')
    setRun((r) => r + 1)
  }

  return (
    <>
      <OSShell revealed={revealed} onReplay={replay}>
        {children}
      </OSShell>
      {showIntro && (
        <Intro key={`intro-${run}`} onReveal={() => setStage('revealed')} onComplete={() => setStage('done')} />
      )}
    </>
  )
}
