import { useState } from 'react'
import { Badge } from '@/components/ui'
import type { Project } from '@/data/types'
import { ACTIVITY_LABEL, type Tone } from '@/lib/constants'
import { fmtDate, fmtTime } from '@/lib/format'
import { personOf, projectActivity } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

type Kind = 'hito' | 'decision' | 'actividad'
interface Row { id: string; at: string; time?: string; kind: Kind; label: string; text: string; who?: string }
const FILTERS: { id: Kind | 'todo'; label: string }[] = [
  { id: 'todo', label: 'Todo' },
  { id: 'hito', label: 'Hitos' },
  { id: 'decision', label: 'Decisiones' },
  { id: 'actividad', label: 'Actividad' },
]
const TONE: Record<Kind, Tone> = { hito: 'primary', decision: 'warn', actividad: 'neutral' }

/** Una sola línea de tiempo: hitos del proyecto, decisiones y actividad, de lo más nuevo a lo más antiguo. */
export function Historial({ p }: { p: Project }) {
  const { ds } = useHub()
  const [filter, setFilter] = useState<Kind | 'todo'>('todo')
  const name = (id: string) => personOf(ds, id)?.name
  const all: Row[] = [
    ...projectActivity(ds, p.id).map((a): Row => ({ id: a.id, at: a.at, time: fmtTime(a.at), kind: a.kind === 'decision' ? 'decision' : 'actividad', label: ACTIVITY_LABEL[a.kind], text: a.text, who: name(a.actorId) })),
    ...p.startHere.decisions.map((d, i): Row => ({ id: `d${i}`, at: d.date, kind: 'decision', label: 'Decisión', text: d.text, who: name(d.byId) })),
    ...p.startHere.history.map((h, i): Row => ({ id: `h${i}`, at: h.date, kind: 'hito', label: 'Hito', text: h.text })),
  ].sort((a, b) => b.at.localeCompare(a.at))
  const rows = all.filter((r) => filter === 'todo' || r.kind === filter)
  return (
    <>
      <div role="group" aria-label="Filtrar el historial" className="mb-5 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={cn('h-9 rounded-lg border px-3 text-sm font-medium', filter === f.id ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>
            {f.label} <span className="tnum font-normal">{f.id === 'todo' ? all.length : all.filter((r) => r.kind === f.id).length}</span>
          </button>
        ))}
      </div>
      {rows.length === 0 && <p className="text-muted-foreground">Nada de este tipo todavía.</p>}
      <ol className="max-w-3xl">
        {rows.map((r, i) => (
          <li key={r.id} className="relative grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-7 pb-5 last:pb-0">
            <div className="tnum pt-px text-right text-[13px] text-soft">{fmtDate(r.at)}{r.time && <span className="block text-xs text-muted-foreground">{r.time}</span>}</div>
            {i < rows.length - 1 && <span aria-hidden className="absolute top-3 -bottom-2 left-[5.6rem] border-l" />}
            <span aria-hidden className={cn('absolute top-1.5 left-[5.6rem] size-2.5 -translate-x-1/2 rounded-full ring-4 ring-background', r.kind === 'hito' ? 'bg-primary' : r.kind === 'decision' ? 'bg-warn' : 'bg-input')} />
            <div className="min-w-0">
              <p className={cn(r.kind === 'hito' && 'font-medium')}>{r.text}</p>
              <p className="mt-0.5 flex items-center gap-2 text-[13px] text-muted-foreground"><Badge tone={TONE[r.kind]}>{r.label}</Badge>{r.who !== r.label && r.who}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
