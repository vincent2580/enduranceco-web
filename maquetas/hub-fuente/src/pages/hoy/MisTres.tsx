import { Clock, Target } from 'lucide-react'
import { Link } from 'react-router'
import { DueText, EmptyState, ProjectLink, SourceChip, TaskCheck } from '@/components/shared'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import type { Task } from '@/data/types'
import { fmtMinutes } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

/** Las 3 tareas del día. La primera abierta va destacada. */
export function MisTres({ tasks }: { tasks: Task[] }) {
  const { modules } = useHub()
  const left = tasks.filter((t) => t.status !== 'done')
  const total = left.reduce((n, t) => n + t.estimateMin, 0)
  return (
    <Card data-visita="mis-tres">
      <CardHeader title={`Mis ${tasks.length} de hoy`} text={left.length ? `Quedan ${left.length}, unos ${fmtMinutes(total)}` : 'Todo hecho por hoy'} />
      {tasks.length === 0 && <div className="px-5 pb-5"><EmptyState title="Sin tareas para hoy" /></div>}
      <ol className="px-2 pb-2">
        {tasks.map((t) => {
          const first = t.id === left[0]?.id
          const done = t.status === 'done'
          const steps = t.checklist.filter((c) => c.done).length
          return (
            <li key={t.id} className={cn('flex items-start gap-3.5 rounded-lg px-3 py-3', first && 'bg-primary-soft')}>
              <div className="pt-0.5"><TaskCheck task={t} /></div>
              <div className="min-w-0 flex-1">
                <p className={cn('font-medium', first && 'text-[17px] leading-snug', done && 'text-muted-foreground line-through')}>{t.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                  <ProjectLink id={t.projectId} />
                  {!done && <DueText task={t} />}
                  <span className="inline-flex items-center gap-1 text-muted-foreground"><Clock size={13} aria-hidden />{fmtMinutes(t.estimateMin)}</span>
                  {t.checklist.length > 0 && <span className="tnum text-muted-foreground">{steps} de {t.checklist.length} pasos</span>}
                  {t.source && <SourceChip source={t.source} />}
                </p>
                {first && modules.foco && (
                  <Button asChild size="sm" className="mt-3 sm:hidden"><Link to={`/foco?tarea=${t.id}`}><Target size={15} aria-hidden />Empezar</Link></Button>
                )}
              </div>
              {done ? <Badge tone="ok" className="mt-0.5">Hecha</Badge> : modules.foco && (
                <Button asChild size="sm" variant={first ? 'default' : 'outline'} className="hidden sm:inline-flex"><Link to={`/foco?tarea=${t.id}`} aria-label={`Empezar: ${t.title}`}>Empezar</Link></Button>
              )}
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
