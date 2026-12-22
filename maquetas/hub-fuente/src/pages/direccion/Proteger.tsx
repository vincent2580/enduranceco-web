import { IA } from '@/nombre-asistente'
import { Lock, LockOpen } from 'lucide-react'
import { EmptyState } from '@/components/shared'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import type { Person } from '@/data/types'
import { capital, fmtDay, fmtMinutes, fmtTime } from '@/lib/format'
import { isPast, taskOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { hoursBetween, shortName } from './util'

/** Huecos sin reuniones que el asistente propone reservar. Al protegerlos aparecen en la agenda de la semana. */
export function Proteger({ lead }: { lead: Person }) {
  const { ds, isDirector, protectedBlocks, actions } = useHub()
  const rows = ds.focusSuggestions.filter((b) => b.personId === lead.id && (!isPast(b.start) || protectedBlocks.includes(b.id)))
  const total = rows.filter((b) => protectedBlocks.includes(b.id)).reduce((n, b) => n + hoursBetween(b.start, b.end), 0)
  return (
    <Card>
      <CardHeader title="Proteger tiempo" text={isDirector ? 'Huecos sin reuniones. Al protegerlos, Slack queda en silencio.' : `Huecos para que ${shortName(lead)} trabaje sin reuniones.`} />
      {rows.length === 0 ? (
        <div className="px-5 pb-5"><EmptyState title="Esta semana ya no quedan huecos" text={`El lunes ${IA.el} propone los de la semana siguiente.`} /></div>
      ) : (
        <ul className="divide-y border-t">
          {rows.map((b) => {
            const on = protectedBlocks.includes(b.id)
            const task = taskOf(ds, b.taskId)
            const when = `${capital(fmtDay(b.start).replace(/^el /, ''))}, ${fmtTime(b.start)} a ${fmtTime(b.end)}`
            return (
              <li key={b.id} className={cn('flex items-start gap-3 px-5 py-3', on && 'bg-primary-soft')}>
                <div className="min-w-0 flex-1">
                  <p className="tnum text-sm font-medium">{when}</p>
                  <p className="text-[13px] text-soft">{fmtMinutes(hoursBetween(b.start, b.end) * 60)}. {b.reason}.</p>
                  {task && <p className="text-[13px] text-muted-foreground">Para: {task.title}</p>}
                </div>
                {isDirector ? (
                  <Button size="sm" variant={on ? 'ghost' : 'outline'} aria-label={`${on ? 'Liberar' : 'Proteger'}: ${when}`} onClick={() => actions.toggleBlock(b.id)}>
                    {on ? <LockOpen size={14} aria-hidden /> : <Lock size={14} aria-hidden />}
                    {on ? 'Liberar' : 'Proteger'}
                  </Button>
                ) : (
                  <Badge tone={on ? 'primary' : 'neutral'}>{on ? 'Protegido' : 'Propuesto'}</Badge>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {total > 0 && <p className="border-t px-5 py-3 text-sm font-medium text-primary">{fmtMinutes(total * 60)} de tiempo protegido esta semana</p>}
    </Card>
  )
}
