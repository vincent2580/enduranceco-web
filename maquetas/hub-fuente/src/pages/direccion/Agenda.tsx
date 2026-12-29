import { Lock, Plus } from 'lucide-react'
import { useState } from 'react'
import { Card, CardHeader } from '@/components/ui'
import { inWeek, isFree, NOW, WEEKDAY } from '@/data/build'
import type { CalendarItem, CalendarKind, Person } from '@/data/types'
import { WEEKDAYS, WEEKDAYS_SHORT } from '@/lib/constants'
import { fmtTime, plural } from '@/lib/format'
import { isPast, weekMeetings } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { isWeekend, shortName } from './util'

/** Alto de una hora, en píxeles. */
const HOUR = 50
const LOOK: Record<CalendarKind, string> = {
  cliente: 'border-info bg-info-soft text-info',
  interna: 'border-muted-foreground bg-muted text-soft',
  foco: 'border-primary bg-primary-soft text-primary',
  personal: 'border-warn bg-warn-soft text-warn',
}
const hourOf = (iso: string) => new Date(iso).getHours() + new Date(iso).getMinutes() / 60
const dateOf = (d: number) => new Date(inWeek(d, '12:00')).getDate()

/** Lunes a viernes: reuniones, tiempo protegido y huecos propuestos (se protegen con un clic). En móvil, un día cada vez. */
export function Agenda({ lead }: { lead: Person }) {
  const { ds, isDirector, protectedBlocks, actions } = useHub()
  const [day, setDay] = useState(WEEKDAY)
  const items = weekMeetings(ds, lead.id)
  const meetings = items.filter((i) => i.kind !== 'foco')
  const free = ds.focusSuggestions.filter((b) => b.personId === lead.id && !protectedBlocks.includes(b.id) && !isPast(b.start))
  const from = Math.min(9, ...items.map((i) => Math.floor(hourOf(i.start))))
  const to = Math.max(18, ...items.map((i) => Math.ceil(hourOf(i.end))))
  const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const height = (to - from) * HOUR + 12
  const pos = (x: { start: string; end: string }) => ({ top: (hourOf(x.start) - from) * HOUR + 1, height: Math.max(21, (hourOf(x.end) - hourOf(x.start)) * HOUR - 2) })
  const now = NOW.getHours() + NOW.getMinutes() / 60

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between">
      <CardHeader
        title={isDirector ? 'Tu agenda' : `Agenda de ${shortName(lead)}`}
        text={`${plural(meetings.length, 'reunión', 'reuniones')}, ${meetings.filter((i) => i.kind === 'cliente').length} con clientes${isWeekend ? '. Semana que viene' : ''}`}
      />
          <ul className="flex flex-wrap gap-x-4 gap-y-1 px-5 pb-3 text-[13px] text-soft md:pt-4.5">
            {([['cliente', 'Cliente'], ['interna', 'Interna'], ['foco', 'Protegido']] as const).map(([k, label]) => (
              <li key={k} className="flex items-center gap-1.5"><span aria-hidden className={cn('size-3 rounded-sm border-l-[3px]', LOOK[k])} />{label}</li>
            ))}
            {free.length > 0 && <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-sm border border-dashed border-primary" />Hueco propuesto</li>}
          </ul>
      </div>
      <div role="group" aria-label="Día" className="grid grid-cols-5 gap-1 px-4 pb-3 md:hidden">
        {WEEKDAYS_SHORT.map((l, d) => (
          <button key={l} type="button" aria-pressed={d === day} aria-label={`${WEEKDAYS[d]} ${dateOf(d)}`} onClick={() => setDay(d)} className={cn('h-11 rounded-lg text-[13px] font-medium', d === day ? 'bg-primary text-primary-foreground' : 'bg-muted text-soft')}>
            {l} {dateOf(d)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] border-t md:grid-cols-[3.25rem_repeat(5,minmax(0,1fr))]">
        <div className="hidden border-b md:block" />
        {WEEKDAYS.map((l, d) => (
          <div key={l} aria-hidden className={cn('hidden border-b border-l px-2 py-2 text-[13px] md:block', d === WEEKDAY ? 'bg-primary-soft font-semibold text-primary' : 'text-soft')}>
            {l} <span className="tnum">{dateOf(d)}</span>{d === WEEKDAY && !isWeekend && ', hoy'}
          </div>
        ))}
        <div className="tnum relative mt-3 text-right text-xs text-muted-foreground" style={{ height }} aria-hidden>
          {hours.map((h) => <span key={h} className="absolute right-2 -translate-y-1/2" style={{ top: (h - from) * HOUR }}>{h}:00</span>)}
        </div>
        {WEEKDAYS.map((l, d) => (
          <div key={l} role="group" aria-label={`${l} ${dateOf(d)}`} className={cn('relative pt-3', d !== day && 'max-md:hidden')}>
            <div className="absolute inset-y-0 left-0 border-l" aria-hidden />
            <div className="relative" style={{ height }}>
              {hours.map((h) => <span key={h} aria-hidden className="absolute inset-x-0 border-t" style={{ top: (h - from) * HOUR }} />)}
              {isFree(d) && <p className="absolute inset-x-1 inset-y-0 grid place-items-center rounded-md bg-muted text-sm text-muted-foreground">Festivo</p>}
              {items.filter((i) => i.weekday === d).map((i) => <Bloque key={i.id} item={i} style={pos(i)} />)}
              {free.filter((b) => b.weekday === d).map((b) => {
                const look = 'absolute inset-x-1 flex flex-col justify-start overflow-hidden rounded-md border border-dashed border-primary/60 bg-card px-2 py-1 text-left text-xs leading-4 text-primary'
                const body = (
                  <>
                    <span className="flex items-center gap-1 font-medium">{isDirector && <Plus size={13} className="shrink-0" aria-hidden />}{isDirector ? 'Proteger' : 'Hueco propuesto'}</span>
                    <span className="tnum">{fmtTime(b.start)} a {fmtTime(b.end)}</span>
                  </>
                )
                return isDirector ? (
                  <button key={b.id} type="button" onClick={() => actions.toggleBlock(b.id)} title={b.reason} aria-label={`Proteger en la agenda: ${l.toLowerCase()}, ${fmtTime(b.start)} a ${fmtTime(b.end)}`} className={cn(look, 'transition-[background-color,border-color,box-shadow] duration-150 hover:border-solid hover:border-primary hover:bg-primary-soft hover:inset-ring hover:inset-ring-primary focus-visible:border-solid focus-visible:bg-primary-soft')} style={pos(b)}>{body}</button>
                ) : (
                  <div key={b.id} className={look} style={pos(b)}>{body}</div>
                )
              })}
              {d === WEEKDAY && !isWeekend && now > from && now < to && (
                <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-bad" style={{ top: (now - from) * HOUR }}>
                  <span className="absolute -top-[5px] -left-1 size-2 rounded-full bg-bad" />
                  <span className="sr-only">Ahora</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

function Bloque({ item, style }: { item: CalendarItem; style: { top: number; height: number } }) {
  const past = isPast(item.end)
  const lines = Math.floor((style.height - 4) / 16)
  return (
    <div title={`${item.title}, ${fmtTime(item.start)} a ${fmtTime(item.end)}, ${item.place}`} className={cn('absolute inset-x-1 overflow-hidden rounded-md border-l-[3px] px-2 py-0.5 text-xs leading-4', LOOK[item.kind], past && 'bg-muted text-muted-foreground')} style={style}>
      <p className={cn('font-medium', lines <= 1 ? 'truncate' : 'line-clamp-2')}>
        {item.kind === 'foco' && <Lock size={11} className="mr-1 inline align-[-1px]" aria-hidden />}
        {item.title}
      </p>
      <p className={lines >= 3 ? 'tnum' : 'sr-only'}>{fmtTime(item.start)} a {fmtTime(item.end)}</p>
    </div>
  )
}
