'use client'

import { useEffect, useRef, useState } from 'react'
import { CHAMBERS, type ChamberId, type OSData } from '@/lib/types'

type Line = { kind: 'in' | 'out' | 'err' | 'accent'; text: string }

type Props = {
  open: boolean
  onClose: () => void
  data: OSData
  chamber: ChamberId
  onNavigate: (id: ChamberId) => void
  onReplay: () => void
  onMatrix: () => void
}

const COMMANDS = ['help', 'ls', 'cd', 'cat', 'whoami', 'neofetch', 'matrix', 'replay', 'date', 'echo', 'history', 'clear', 'exit', 'sudo']

const LOGO = String.raw`
   ███╗   ██╗ █████╗ ██╗██╗   ██╗██╗   ██╗ █████╗
   ████╗  ██║██╔══██╗██║╚██╗ ██╔╝╚██╗ ██╔╝██╔══██╗
   ██╔██╗ ██║███████║██║ ╚████╔╝  ╚████╔╝ ███████║
   ██║╚██╗██║██╔══██║██║  ╚██╔╝    ╚██╔╝  ██╔══██║
   ██║ ╚████║██║  ██║██║   ██║      ██║   ██║  ██║
   ╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝   ╚═╝      ╚═╝   ╚═╝  ╚═╝`

let gpuName: string | undefined
function gpu() {
  if (gpuName !== undefined) return gpuName
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    gpuName = (ext && gl?.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || 'unknown'
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    gpuName = 'unknown'
  }
  return gpuName!
}

const BOOT: Line[] = [
  { kind: 'accent', text: 'nsh 2.6.0 — naiyya shell. type `help` to list commands.' },
]

export function Terminal({ open, onClose, data, chamber, onNavigate, onReplay, onMatrix }: Props) {
  const [lines, setLines] = useState<Line[]>(BOOT)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const born = useRef(0)

  useEffect(() => {
    if (!born.current) born.current = performance.now()
    if (open) inputRef.current?.focus()
  }, [open])
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [lines])

  const files = [
    ...data.projects.map((p) => ({ name: p.slug, dir: 'projects', body: `${p.title} — ${p.description}\nROLE ${p.role} · ${p.year}\nTAGS ${p.tags.join(', ')}` })),
    ...data.publications.map((p) => ({ name: p.slug, dir: 'research', body: `${p.title}\n${p.venue} · ${p.year} · ${p.area}\n\n${p.abstract}` })),
    ...data.writings.map((w) => ({ name: w.slug, dir: 'archive', body: `${w.title} (${w.kind}, ${w.readingTime} min)\n${w.description}` })),
  ]
  const chamberIds = CHAMBERS.map((c) => c.id as string)
  const cwd = chamber === 'home' ? '~' : `~/${chamber}`

  const run = (raw: string): Line[] | 'clear' => {
    const [cmd = '', ...args] = raw.trim().split(/\s+/)
    const arg = args.join(' ')
    switch (cmd) {
      case '':
        return []
      case 'help':
        return [
          'ls [dir]        list chambers, or files in a chamber',
          'cd <chamber>    fly the camera to a chamber (cd .. / cd ~)',
          'cat <file>      print a project, paper or essay',
          'whoami          identify yourself',
          'neofetch        system information',
          'matrix          toggle the green rain',
          'replay          replay the entry sequence',
          'date · echo · history · clear · exit',
        ].map((text) => ({ kind: 'out', text }))
      case 'ls': {
        const dir = (arg || (chamber === 'home' ? '' : chamber)).replace(/^~\/?|\/$/g, '')
        if (!dir) return [{ kind: 'accent', text: chamberIds.filter((c) => c !== 'home').map((c) => `${c}/`).join('   ') }]
        if (!chamberIds.includes(dir)) return [{ kind: 'err', text: `ls: cannot access '${dir}': No such chamber` }]
        const inDir = files.filter((f) => f.dir === dir).map((f) => f.name)
        return [{ kind: 'out', text: inDir.length ? inDir.join('\n') : '(empty — this chamber is a feeling, not a folder)' }]
      }
      case 'cd': {
        const dir = arg.replace(/^~\/?|\/$/g, '')
        const id = !dir || dir === '..' ? 'home' : dir
        if (!chamberIds.includes(id)) return [{ kind: 'err', text: `cd: no such chamber: ${arg}` }]
        onNavigate(id as ChamberId)
        return [{ kind: 'accent', text: `↯ warping to ${id.toUpperCase()}…` }]
      }
      case 'cat': {
        if (!arg) return [{ kind: 'err', text: 'cat: missing file operand. try `ls projects`' }]
        const f = files.find((x) => x.name === arg.split('/').pop())
        return f ? [{ kind: 'out', text: f.body }] : [{ kind: 'err', text: `cat: ${arg}: No such file` }]
      }
      case 'whoami':
        return [{ kind: 'out', text: 'guest (uid=1000, groups=curious)\nyou are being noticed, not watched.' }]
      case 'neofetch': {
        const up = (performance.now() - born.current) / 1000
        const info = [
          `OS        NAIYYA.OS 2.6 (a mind in progress)`,
          `KERNEL    affect-6.1.0-circumplex`,
          `UPTIME    ${Math.floor(up / 60)}m ${Math.floor(up % 60)}s`,
          `SHELL     nsh 2.6.0`,
          `DISPLAY   ${window.innerWidth}x${window.innerHeight} @${window.devicePixelRatio}x`,
          `GPU       ${gpu()}`,
          `PROJECTS  ${data.projects.length}   PAPERS ${data.publications.length}   ESSAYS ${data.writings.length}`,
          `THEME     six-eye blue on void navy`,
        ]
        return [{ kind: 'accent', text: LOGO }, { kind: 'out', text: info.join('\n') }]
      }
      case 'matrix':
        onMatrix()
        return [{ kind: 'accent', text: 'wake up, guest… follow the white rabbit.' }]
      case 'replay':
        onReplay()
        return [{ kind: 'accent', text: 'rebooting entry sequence…' }]
      case 'date':
        return [{ kind: 'out', text: new Date().toString() }]
      case 'echo':
        return [{ kind: 'out', text: arg }]
      case 'history':
        return [{ kind: 'out', text: history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n') || '(empty)' }]
      case 'clear':
        return 'clear'
      case 'exit':
        onClose()
        return []
      case 'sudo':
        return [{ kind: 'err', text: 'guest is not in the sudoers file. this incident will be reported to selene.' }]
      case 'rm':
        return [{ kind: 'err', text: 'rm: forgetting is a feature, but not that one.' }]
      default:
        return [{ kind: 'err', text: `nsh: command not found: ${cmd}` }]
    }
  }

  const submit = () => {
    const out = run(input)
    const echo: Line = { kind: 'in', text: `guest@naiyya.os:${cwd}$ ${input}` }
    setLines((l) => (out === 'clear' ? [] : [...l, echo, ...out]))
    if (input.trim()) setHistory((h) => [...h, input])
    setInput('')
    setCursor(-1)
  }

  const complete = () => {
    const parts = input.split(' ')
    const last = parts[parts.length - 1]
    const pool = parts.length === 1 ? COMMANDS : parts[0] === 'cat' ? files.map((f) => f.name) : chamberIds
    const hits = pool.filter((p) => p.startsWith(last))
    if (hits.length === 1) {
      parts[parts.length - 1] = hits[0]
      setInput(parts.join(' ') + (parts.length === 1 ? ' ' : ''))
    } else if (hits.length > 1) {
      setLines((l) => [...l, { kind: 'out', text: hits.join('   ') }])
    }
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit()
    else if (e.key === 'Tab') {
      e.preventDefault()
      complete()
    } else if (e.key === 'Escape' || e.key === '`') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (!history.length) return
      const next = e.key === 'ArrowUp' ? (cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1)) : cursor < 0 ? -1 : cursor + 1
      if (next >= history.length || next < 0) {
        setCursor(-1)
        setInput('')
      } else {
        setCursor(next)
        setInput(history[next])
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  return (
    <div
      role="dialog"
      aria-label="Terminal"
      aria-hidden={!open}
      inert={!open}
      className={`terminal fixed inset-x-0 top-0 z-40 h-[min(28rem,62svh)] border-b border-primary/40 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] lg:left-64 ${
        open ? 'translate-y-0' : '-translate-y-[105%]'
      }`}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-2 text-[10px] tracking-[0.3em] text-muted-foreground">
        <span>
          <span className="text-primary">●</span> NSH · TTY0 · {cwd}
        </span>
        <button type="button" onClick={onClose} className="hover:text-primary">
          ESC ✕
        </button>
      </div>
      <div ref={scrollRef} className="h-[calc(100%-2.25rem)] overflow-y-auto px-5 py-4 font-mono text-[12px] leading-relaxed">
        {lines.map((l, i) => (
          <pre
            key={i}
            className={`break-words whitespace-pre-wrap ${
              l.kind === 'in' ? 'text-foreground' : l.kind === 'err' ? 'text-destructive' : l.kind === 'accent' ? 'text-primary text-glow' : 'text-muted-foreground'
            }`}
          >
            {l.text}
          </pre>
        ))}
        <label className="flex items-center gap-2">
          <span className="shrink-0 text-primary">guest@naiyya.os:{cwd}$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoComplete="off"
            aria-label="Terminal input"
            className="w-full bg-transparent text-foreground caret-primary outline-none"
          />
        </label>
      </div>
    </div>
  )
}
