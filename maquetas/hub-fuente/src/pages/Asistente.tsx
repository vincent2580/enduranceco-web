import { IA } from '@/nombre-asistente'
import { CheckCheck, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState, PageHeader, PersonChip, ProjectLink, SourceChip } from '@/components/shared'
import { Badge, Button, Card, CardHeader, Progress } from '@/components/ui'
import { fmtAgo, fmtTime, plural } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Contestada, Propuesta } from './asistente/Propuesta'

function Trabajos() {
  const { ds } = useHub()
  return (
    <Card>
      <CardHeader title={`${IA.El} está trabajando en…`} />
      <ul className="divide-y border-t">
        {ds.asistenteJobs.map((j) => (
          <li key={j.id} className="px-5 py-3.5">
            <p className="flex gap-2.5 text-sm font-medium"><LoaderCircle size={16} className="mt-0.5 shrink-0 animate-spin text-primary [animation-duration:2.5s]" aria-hidden />{j.text}</p>
            <div className="mt-2 flex items-center gap-3 pl-[26px]"><Progress value={j.progress} label={j.text} className="flex-1" /><span className="tnum text-xs text-muted-foreground">{j.progress} %</span></div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 pl-[26px] text-[13px] text-muted-foreground"><span>Desde las {fmtTime(j.startedAt)}</span><PersonChip id={j.forId} size={18} /><ProjectLink id={j.projectId} /></p>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function Historial() {
  const { ds } = useHub()
  const [all, setAll] = useState(false)
  const rows = all ? ds.asistenteHistory : ds.asistenteHistory.slice(0, 5)
  return (
    <Card>
      <CardHeader title="Historial" text="Qué se aceptó, quién lo aceptó y de dónde salió" />
      <ul className="divide-y border-t">
        {rows.map((h) => (
          <li key={h.id} className="px-5 py-3">
            <p className="flex items-start justify-between gap-3 text-sm"><span className="min-w-0">{h.text}</span><Badge tone={h.result === 'aceptada' ? 'ok' : 'neutral'}>{h.result === 'aceptada' ? 'Aceptada' : 'Rechazada'}</Badge></p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted-foreground"><PersonChip id={h.byId} size={18} />{fmtAgo(h.at)}<SourceChip source={h.source} /></p>
          </li>
        ))}
      </ul>
      {ds.asistenteHistory.length > 5 && <div className="border-t p-2"><Button variant="ghost" size="sm" className="w-full" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver los ${ds.asistenteHistory.length}`}</Button></div>}
    </Card>
  )
}

export default function Asistente() {
  const { ds, me } = useHub()
  const [params] = useSearchParams()
  const wanted = params.get('propuesta')
  // El orden se fija al entrar: lo mío primero. Una propuesta contestada deja su resultado en el mismo sitio.
  const [queue] = useState(() => [...ds.proposals].sort((a, b) => Number(b.forId === me.id) - Number(a.forId === me.id)))
  const [done, setDone] = useState<Record<string, { result: 'aceptada' | 'rechazada'; edited: boolean }>>({})
  const [mine, setMine] = useState(false)
  const pending = new Set(ds.proposals.map((p) => p.id))
  const own = ds.proposals.filter((p) => p.forId === me.id).length
  const rows = queue.filter((p) => !mine || p.forId === me.id).filter((p) => pending.has(p.id) || done[p.id])
  const left = mine ? own : pending.size

  useEffect(() => {
    if (!wanted) return
    // Un instante después: el marco de la página sube arriba del todo al cambiar de pantalla.
    const f = requestAnimationFrame(() => document.getElementById(`propuesta-${wanted}`)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(f)
  }, [wanted])

  return (
    <>
      <PageHeader title={`${IA.El} propone`} text={`${IA.El} lee correos, reuniones y Slack, y propone cambios con la prueba al lado. Nada cambia hasta que una persona acepta.`} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <section aria-label="Propuestas para revisar" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Mostrar" className="inline-flex rounded-lg border bg-card p-0.5">
              {[{ on: false, label: 'Todas', n: pending.size }, { on: true, label: 'Para mí', n: own }].map((f) => (
                <button key={f.label} type="button" aria-pressed={mine === f.on} onClick={() => setMine(f.on)} className={cn('h-8 rounded-md px-3 text-sm font-medium', mine === f.on ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:text-foreground')}>
                  {f.label} <span className="tnum font-normal">{f.n}</span>
                </button>
              ))}
            </div>
            <p className="text-[13px] text-muted-foreground" aria-live="polite">{left ? `${plural(left, 'propuesta')} por revisar` : 'Todo revisado'}</p>
          </div>
          <div className="space-y-3">
            {rows.map((p) => (pending.has(p.id) ? (
              <Propuesta key={p.id} p={p} highlight={p.id === wanted} onDone={(result, edited) => setDone((d) => ({ ...d, [p.id]: { result, edited } }))} />
            ) : (
              <Contestada key={p.id} p={p} {...done[p.id]} />
            )))}
            {left === 0 && <EmptyState title={mine ? 'No hay propuestas para ti' : 'Todo revisado'} text={`${IA.El} avisa cuando encuentra algo nuevo.`} action={mine && pending.size > 0 ? <Button size="sm" variant="outline" onClick={() => setMine(false)}><CheckCheck size={15} aria-hidden />Ver las del equipo</Button> : undefined} />}
          </div>
        </section>
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Trabajos />
          <Historial />
        </div>
      </div>
    </>
  )
}
