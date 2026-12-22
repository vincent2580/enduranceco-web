import { IA } from '@/nombre-asistente'
import { Card, CardHeader, Progress } from '@/components/ui'
import { ProjectLink } from '@/components/shared'
import { inWeek } from '@/data/build'
import { capital, daysFromToday, fmtDay } from '@/lib/format'
import { team } from '@/lib/selectors'
import { useHub } from '@/state/hub'

/** Resumen de la semana en curso: objetivos, lo entregado y los próximos hitos. */
export function Semana() {
  const { ds } = useHub()
  const goals = team(ds).flatMap((p) => p.goals)
  const done = goals.filter((g) => g.done).length
  const week = ds.activity.filter((a) => a.at >= inWeek(0, '00:00'))
  const facts = [
    { n: week.filter((a) => a.kind === 'entrega').length, one: 'entrega', many: 'entregas' },
    { n: week.filter((a) => a.kind === 'decision').length, one: 'decisión', many: 'decisiones' },
    { n: week.filter((a) => a.kind === 'asistente').length, one: `trabajo ${IA.del}`, many: `trabajos ${IA.del}` },
  ]
  const soon = ds.projects
    .filter((p) => p.status !== 'en_pausa' && daysFromToday(p.nextMilestone.date) >= 0 && daysFromToday(p.nextMilestone.date) <= 7)
    .sort((a, b) => a.nextMilestone.date.localeCompare(b.nextMilestone.date))
  return (
    <Card>
      <CardHeader title="Esta semana" />
      <div className="px-5 pb-5">
        <p className="text-sm"><span className="tnum font-heading text-2xl font-semibold tracking-tight">{done} de {goals.length}</span> objetivos hechos</p>
        <Progress value={Math.round((done / goals.length) * 100)} label="Objetivos hechos" className="mt-2" />
        <ul className="mt-4 grid grid-cols-3 gap-3">
          {facts.map((f) => <li key={f.one} className="text-[13px] text-muted-foreground"><span className="tnum block text-lg font-semibold text-foreground">{f.n}</span>{f.n === 1 ? f.one : f.many}</li>)}
        </ul>
        <h3 className="mt-5 border-t pt-4 text-sm">Hitos de los próximos 7 días</h3>
        <ul className="mt-2 space-y-2.5 text-sm">
          {soon.map((p) => (
            <li key={p.id} className="grid grid-cols-[5.25rem_minmax(0,1fr)] gap-3">
              <span className="text-[13px] text-muted-foreground">{capital(fmtDay(p.nextMilestone.date).replace(/^el /, ''))}</span>
              <span className="min-w-0"><span className="block">{p.nextMilestone.title}</span><ProjectLink id={p.id} className="text-[13px]" /></span>
            </li>
          ))}
          {soon.length === 0 && <li className="text-muted-foreground">Ninguno.</li>}
        </ul>
      </div>
    </Card>
  )
}
