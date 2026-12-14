type Props = {
  index: number
  title: string
  note: string
  children: React.ReactNode
}

export function ChamberFrame({ index, title, note, children }: Props) {
  return (
    <section aria-labelledby={`chamber-${index}`} className="animate-chamber flex flex-col gap-10">
      <header className="flex flex-col gap-3 border-b border-border pb-6">
        <p className="text-[11px] tracking-[0.35em] text-primary">
          {'CHAMBER '}
          {String(index + 1).padStart(2, '0')}
          {' — '}
          {note.toUpperCase()}
        </p>
        <h1 id={`chamber-${index}`} className="text-gloss font-serif text-5xl font-light text-balance md:text-7xl">
          {title}
        </h1>
      </header>
      {children}
    </section>
  )
}
