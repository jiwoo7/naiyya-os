'use client'

import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import type { Project } from '@/lib/types'
import { ChamberFrame } from '../chamber-frame'
import { CrystalArtifact } from '../crystal-artifact'

export function ProjectsChamber({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0)
  const project = projects[active]

  return (
    <ChamberFrame index={1} title="Projects" note="Case files in crystal">
      <div role="tablist" aria-label="Projects" className="flex flex-wrap gap-2">
        {projects.map((p, i) => (
          <button
            key={p.slug}
            role="tab"
            type="button"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`border px-4 py-2 text-xs tracking-[0.25em] transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
              i === active
                ? 'border-primary text-primary'
                : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground'
            }`}
          >
            {p.title.toUpperCase()}
          </button>
        ))}
      </div>

      {project && (
        <article key={project.slug} className="animate-chamber grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="glass relative flex min-h-80 flex-col justify-between overflow-hidden lg:min-h-[32rem]">
            <div className="flex items-center justify-between p-4 text-[10px] tracking-[0.3em] text-muted-foreground">
              <span>{project.codename}</span>
              <span>DRAG TO ROTATE</span>
            </div>
            <CrystalArtifact
              variant={project.artifact}
              label={`Interactive crystalline artifact representing ${project.title}`}
              className="absolute inset-0"
            />
            <div className="relative flex flex-wrap gap-2 p-4">
              {project.tags.map((t) => (
                <span key={t} className="border border-border bg-background/60 px-2 py-1 text-[10px] tracking-[0.2em] text-muted-foreground">
                  {t.toUpperCase()}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <h3 className="font-serif text-4xl font-light text-foreground md:text-5xl">{project.title}</h3>
              <p className="text-base leading-relaxed text-pretty text-muted-foreground">{project.description}</p>
              <p className="text-[11px] tracking-[0.3em] text-primary">
                {project.role.toUpperCase()} · {project.year}
              </p>
            </div>
            <dl className="flex flex-col border-t border-border">
              {[
                ['THE PROBLEM', project.problem],
                ['THE APPROACH', project.approach],
                ['THE OUTCOME', project.outcome],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-2 border-b border-border py-5 md:grid-cols-[9rem_1fr] md:gap-6">
                  <dt className="text-[11px] tracking-[0.3em] text-muted-foreground">{k}</dt>
                  <dd className="text-sm leading-relaxed text-foreground/90">{v}</dd>
                </div>
              ))}
            </dl>
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center gap-2 border border-primary px-4 py-2 text-xs tracking-[0.25em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                OPEN PROJECT <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </article>
      )}
    </ChamberFrame>
  )
}
