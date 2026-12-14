import { ChamberFrame } from '../chamber-frame'
import { CrystalArtifact } from '../crystal-artifact'

const TENETS = [
  { k: 'ON-DEVICE FIRST', v: 'Inference runs where the person is. Raw signals never need to travel.' },
  { k: 'LEGIBLE BY DEFAULT', v: 'Every conclusion the system draws can be inspected, questioned and corrected.' },
  { k: 'FORGETTING IS A FEATURE', v: 'Memory is opt-in, scoped and erasable in a single gesture.' },
  { k: 'CULTURALLY ATTENTIVE', v: 'Models are evaluated across communities, not averaged over them.' },
]

const HORIZONS = [
  { h: 'NEAR', t: 'Open research on uncertainty-aware affect models and cross-cultural evaluation.' },
  { h: 'MID', t: 'Aura Selene: a private, on-device companion that understands context and mood.' },
  { h: 'FAR', t: 'A pantheon of small, trustworthy intelligences that people own outright.' },
]

export function PantheonChamber() {
  return (
    <ChamberFrame index={5} title="Aura Pantheon" note="What comes next">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="glass relative aspect-square w-full overflow-hidden">
          <CrystalArtifact variant="selene" label="Interactive crystalline artifact representing Aura Selene" className="absolute inset-0" />
          <span className="absolute top-4 left-4 text-[10px] tracking-[0.3em] text-muted-foreground">AURA SELENE · PROTOTYPE</span>
        </div>
        <div className="flex flex-col gap-6">
          <h3 className="font-serif text-4xl leading-tight font-light text-balance text-foreground md:text-6xl">
            Aura Selene
          </h3>
          <p className="text-base leading-relaxed text-pretty text-muted-foreground">
            A privacy-first AI companion designed to understand mood and context without ever exporting the person
            it serves. Selene is the first figure in the Aura Pantheon: a family of small, personal intelligences
            built on one promise. You are understood, not harvested.
          </p>
          <p className="text-[11px] tracking-[0.35em] text-primary">STATUS: IN DESIGN · NOT YET PUBLIC</p>
        </div>
      </div>

      <dl className="grid gap-px border border-border bg-border sm:grid-cols-2">
        {TENETS.map((t) => (
          <div key={t.k} data-tilt="10" className="flex flex-col gap-2 bg-background/85 p-6 backdrop-blur-md">
            <dt className="text-[11px] tracking-[0.3em] text-primary">{t.k}</dt>
            <dd className="font-serif text-xl leading-snug text-foreground">{t.v}</dd>
          </div>
        ))}
      </dl>

      <ol className="flex flex-col border-t border-border">
        {HORIZONS.map((h) => (
          <li key={h.h} className="grid gap-2 border-b border-border py-6 md:grid-cols-[8rem_1fr]">
            <span className="text-[11px] tracking-[0.35em] text-muted-foreground">HORIZON · {h.h}</span>
            <span className="font-serif text-2xl leading-snug font-light text-foreground">{h.t}</span>
          </li>
        ))}
      </ol>
    </ChamberFrame>
  )
}
