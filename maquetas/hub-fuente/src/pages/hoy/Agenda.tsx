import { Lock, MapPin } from 'lucide-react'
import { useAbrir } from '@/components/acciones/Acciones'
import { AvatarStack, EmptyState } from '@/components/shared'
import { Badge, Card, CardHeader } from '@/components/ui'
import type { CalendarItem } from '@/data/types'
import { WEEKDAY } from '@/data/build'
import { WEEKDAYS } from '@/lib/constants'
import { fmtTime } from '@/lib/format'
import { isPast } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

/** Reuniones del día. Las pasadas quedan en gris y la siguiente lleva etiqueta. */
export function Agenda({ meetings, weekend }: { meetings: CalendarItem[]; weekend: boolean }) {
  const { me } = useHub()
  const { abrir } = useAbrir()
  const next = meetings.find((m) => !isPast(m.end))
  return (
    <Card>
      <CardHeader title={weekend ? `Reuniones del ${WEEKDAYS[WEEKDAY].toLowerCase()}` : 'Reuniones de hoy'} />
      {meetings.length === 0 ? (
        <div className="px-5 pb-5"><EmptyState title="Día sin reuniones" /></div>
      ) : (
        <ol className="space-y-1 px-2 pb-3">
          {meetings.map((m) => {
            const past = isPast(m.end)
            const isNext = m === next
            const others = m.attendeeIds.filter((id) => id !== me.id)
            return (
              <li key={m.id} className={cn('grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3 rounded-lg px-3 py-2', isNext && 'bg-muted')}>
                <div className={cn('tnum pt-[3px] text-sm leading-5 font-medium', past && 'text-muted-foreground')}>
                  {fmtTime(m.start)}
                  <span className="block text-xs font-normal text-muted-foreground">{fmtTime(m.end)}</span>
                </div>
                <div className="min-w-0">
                  <p className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-5 min-h-[26px] font-medium', past && 'text-muted-foreground')}>
                    {m.kind === 'foco' && <Lock size={13} aria-hidden />}
                    {m.kind === 'foco' ? m.title : <button type="button" onClick={() => abrir(m.id)} className="text-left hover:text-primary">{m.title}</button>}
                    {isNext && !weekend && <Badge tone="primary">{isPast(m.start) ? 'Ahora' : 'Siguiente'}</Badge>}
                    {past && <Badge>Terminada</Badge>}
                  </p>
                  {m.prep && !past && <p className="mt-0.5 text-[13px] text-soft">{m.prep}</p>}
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="flex min-w-0 items-center gap-1">{m.place && <MapPin size={12} className="shrink-0" aria-hidden />}<span className="truncate">{m.place}</span></span>
                    {others.length > 0 && <AvatarStack ids={others.slice(0, 5)} size={20} />}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}
