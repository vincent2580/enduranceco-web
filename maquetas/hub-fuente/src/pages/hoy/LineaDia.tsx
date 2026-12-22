import { NOW, WORKDAY, TODAY } from '@/data/build'
import type { CalendarItem, CalendarKind } from '@/data/types'
import { fmtTime } from '@/lib/format'
import { isPast } from '@/lib/selectors'
import { cn } from '@/lib/utils'

const FROM = 8
const TO = 19
const at = (iso: string) => new Date(iso).getHours() + new Date(iso).getMinutes() / 60
const pct = (h: number) => `${((Math.min(TO, Math.max(FROM, h)) - FROM) / (TO - FROM)) * 100}%`
const LOOK: Record<CalendarKind, string> = {
  cliente: 'bg-info text-white',
  interna: 'bg-muted-foreground text-white',
  foco: 'bg-primary text-primary-foreground',
  personal: 'bg-warn text-white',
}
const LEGEND: [CalendarKind, string][] = [['cliente', 'Con clientes'], ['interna', 'Internas'], ['foco', 'Tiempo protegido'], ['personal', 'Personal']]

/** El día de un vistazo: de 8 a 19, lo ocupado, los huecos y la hora actual. El detalle está en la lista de reuniones. */
export function LineaDia({ items }: { items: CalendarItem[] }) {
  const today = TODAY.getTime() === WORKDAY.getTime()
  const now = NOW.getHours() + NOW.getMinutes() / 60
  const kinds = LEGEND.filter(([k]) => items.some((i) => i.kind === k))
  return (
    <section aria-label="Tu día" className="mb-5 rounded-xl border bg-card px-5 pt-3.5 pb-3 shadow-card">
      <div className="relative h-9 rounded-md bg-primary-soft">
        {items.map((i) => {
          const wide = at(i.end) - at(i.start) >= 0.75
          return (
            <div key={i.id} title={`${i.title}, ${fmtTime(i.start)} a ${fmtTime(i.end)}`} className={cn('absolute inset-y-0 flex min-w-1.5 items-center overflow-hidden rounded-sm border-x border-card px-1.5 text-xs font-medium', LOOK[i.kind], isPast(i.end) && 'opacity-45')} style={{ left: pct(at(i.start)), width: `calc(${pct(at(i.end))} - ${pct(at(i.start))})` }}>
              <span className={cn('truncate max-lg:sr-only', !wide && 'sr-only')}>{i.title}</span>
            </div>
          )
        })}
        {today && now > FROM && now < TO && (
          <div className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-bad" style={{ left: pct(now) }}><span className="sr-only">Ahora</span></div>
        )}
      </div>
      <div aria-hidden className="tnum relative mt-1.5 h-4 text-xs text-muted-foreground">
        {[8, 10, 12, 14, 16, 18].map((h) => <span key={h} className={cn('absolute', h > FROM && '-translate-x-1/2')} style={{ left: pct(h) }}>{h}:00</span>)}
      </div>
      <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-soft">
        {kinds.map(([k, label]) => <li key={k} className="flex items-center gap-1.5"><span aria-hidden className={cn('size-2.5 rounded-sm', LOOK[k])} />{label}</li>)}
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm border bg-primary-soft" />Libre</li>
      </ul>
    </section>
  )
}
