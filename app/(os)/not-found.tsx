import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="flex min-h-[60svh] flex-col justify-center gap-6">
      <p className="text-[11px] tracking-[0.4em] text-primary">ERROR 404 · CHAMBER NOT FOUND</p>
      <h1 className="text-gloss font-serif text-6xl font-light md:text-8xl">Lost in the void.</h1>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
        This page does not exist, or it was sealed in the Prison Realm. Press <kbd className="text-primary">~</kbd> and type{' '}
        <code className="text-primary">ls</code>, or head back.
      </p>
      <Link href="/" className="w-fit border border-primary px-4 py-2 text-xs tracking-[0.25em] text-primary hover:bg-primary hover:text-primary-foreground">
        RETURN TO THE THRESHOLD
      </Link>
    </section>
  )
}
