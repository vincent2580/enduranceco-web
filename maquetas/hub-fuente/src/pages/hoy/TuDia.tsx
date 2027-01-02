import { Lock, MapPin, Plus } from 'lucide-react'
import { useAbrir } from '@/components/acciones/Acciones'
import { AvatarStack } from '@/components/shared'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import { NOW, TODAY, toDay, WORKDAY } from '@/data/build'
import type { CalendarItem, CalendarKind } from '@/data/types'
import { capital, fmtLong, fmtMinutes, fmtTime } from '@/lib/format'
import { isPast } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

/** Alto de una hora, en px. */
const HORA = 52
const at = (iso: string) => new Date(iso).getHours() + new Date(iso).getMinutes() / 60
const LOOK: Record<CalendarKind, { caja: string; raya: string }> = {
  cliente: { caja: 'bg-info-soft text-info', raya: 'bg-info' },
  interna: { caja: 'bg-muted text-foreground', raya: 'bg-muted-foreground' },
  foco: { caja: 'bg-primary-soft text-primary', raya: 'bg-primary' },
  personal: { caja: 'bg-warn-soft text-warn', raya: 'bg-warn' },
}

/** El día de arriba abajo, con las reuniones dentro. «escala»: cada hora ocupa lo mismo. «lista»: solo lo que hay y los huecos. */
export function TuDia({ items, estilo }: { items: CalendarItem[]; estilo: 'escala' | 'lista' }) {
  const { crear } = useAbrir()
  const today = TODAY.getTime() === WORKDAY.getTime()
  return (
    <Card aria-label="Tu día">
      <CardHeader
        title="Tu día"
        text={today ? undefined : capital(fmtLong(WORKDAY.toISOString()))}
        action={<Button variant="ghost" size="icon-sm" className="-mt-1 -mr-2" aria-label="Añadir una reunión" title="Añadir una reunión" onClick={() => crear({ kind: 'reunion', day: toDay(WORKDAY) })}><Plus size={16} /></Button>}
      />
      {estilo === 'escala' && <div className="max-lg:hidden"><Escala items={items} today={today} /></div>}
      <div className={cn(estilo === 'escala' && 'lg:hidden')}><Recorrido items={items} today={today} /></div>
    </Card>
  )
}

function Titulo({ m }: { m: CalendarItem }) {
  const { abrir } = useAbrir()
  return m.kind === 'foco' ? <span className="inline-flex items-center gap-1.5"><Lock size={13} aria-hidden />{m.title}</span> : <button type="button" onClick={() => abrir(m.id)} className="max-w-full truncate text-left after:absolute after:inset-0 hover:underline">{m.title}</button>
}

function Escala({ items, today }: { items: CalendarItem[]; today: boolean }) {
  const { me } = useHub()
  const desde = Math.min(8, ...items.map((i) => Math.floor(at(i.start))))
  const hasta = Math.max(19, ...items.map((i) => Math.ceil(at(i.end))))
  const now = NOW.getHours() + NOW.getMinutes() / 60
  // Si dos coinciden, se reparten el ancho.
  const junto = (a: CalendarItem) => items.filter((b) => at(b.start) < at(a.end) && at(a.start) < at(b.end))
  return (
    <div className="px-4 pb-4">
      <ol className="relative" style={{ height: (hasta - desde) * HORA + 8 }}>
        {Array.from({ length: hasta - desde + 1 }, (_, i) => (
          <li key={i} aria-hidden className="tnum pointer-events-none absolute inset-x-0 flex items-center gap-2 text-xs leading-none text-muted-foreground" style={{ top: i * HORA }}>
            <span className="w-9 shrink-0 text-right">{desde + i}:00</span><span className="h-px flex-1 bg-border/70" />
          </li>
        ))}
        {items.map((m) => {
          const min = (at(m.end) - at(m.start)) * 60, alto = Math.max(28, (min / 60) * HORA - 3), corto = alto < 44, past = isPast(m.end)
          const grupo = junto(m), ancho = 100 / grupo.length
          const otros = m.attendeeIds.filter((id) => id !== me.id)
          return (
            <li key={m.id} title={`${m.title}, ${fmtTime(m.start)} a ${fmtTime(m.end)}`} className="absolute right-0 left-11" style={{ top: (at(m.start) - desde) * HORA + 7, height: alto }}>
              <div className={cn('absolute inset-y-0 overflow-hidden rounded-lg pr-2 pl-3 text-[13px] leading-[18px]', LOOK[m.kind].caja, past && 'opacity-55', corto ? 'flex items-center gap-2' : 'py-1.5')} style={{ left: `${grupo.indexOf(m) * ancho}%`, width: `calc(${ancho}% - ${grupo.length > 1 ? 3 : 0}px)` }}>
                <span aria-hidden className={cn('absolute inset-y-0 left-0 w-1', LOOK[m.kind].raya)} />
                <p className={cn('truncate font-medium', corto && 'min-w-0 flex-1')}><Titulo m={m} /></p>
                <p className={cn('flex items-center gap-2 text-xs', corto && 'shrink-0', corto && grupo.length > 1 && 'hidden')}>
                  <span className="tnum shrink-0">{fmtTime(m.start)}{!corto && grupo.length === 1 && ` a ${fmtTime(m.end)}`}</span>
                  {!corto && grupo.length === 1 && otros.length > 0 && <AvatarStack ids={otros.slice(0, 4)} size={18} />}
                </p>
                {alto > 84 && m.prep && !past && <p className="mt-1 line-clamp-2 text-xs">{m.prep}</p>}
              </div>
            </li>
          )
        })}
        {today && now > desde && now < hasta && <li className="pointer-events-none absolute right-0 left-11 h-0.5 bg-bad" style={{ top: (now - desde) * HORA + 5 }}><span className="sr-only">Ahora</span><span aria-hidden className="absolute -top-[3px] -left-1 size-2 rounded-full bg-bad" /></li>}
      </ol>
    </div>
  )
}

function Recorrido({ items, today }: { items: CalendarItem[]; today: boolean }) {
  const { me } = useHub()
  const next = items.find((m) => !isPast(m.end))
  if (!items.length) return <p className="px-5 pb-5 text-sm text-muted-foreground">Día sin reuniones. Lo tienes libre.</p>
  return (
    <ol className="px-5 pb-4">
      {items.map((m, i) => {
        const antes = items[i - 1], hueco = Math.round((at(m.start) - (antes ? at(antes.end) : 8)) * 60), past = isPast(m.end)
        const otros = m.attendeeIds.filter((id) => id !== me.id)
        return [
          hueco >= 30 && <Libre key={`h${m.id}`} min={hueco} />,
          <li key={m.id} className={cn('relative grid grid-cols-[2.75rem_10px_minmax(0,1fr)] gap-x-2.5', past && 'opacity-60')}>
            <span className="tnum pt-2 text-right text-[13px] font-medium">{fmtTime(m.start)}</span>
            <span aria-hidden className="relative flex justify-center"><span className="absolute inset-y-0 w-px bg-border" /><span className={cn('relative mt-3.5 size-2.5 rounded-full ring-3 ring-card', LOOK[m.kind].raya)} /></span>
            <div className={cn('relative my-1 min-w-0 rounded-lg px-2.5 py-1.5 text-sm', m === next ? LOOK[m.kind].caja : 'text-foreground')}>
              <p className="flex items-center gap-2 font-medium"><span className="min-w-0 truncate"><Titulo m={m} /></span>{m === next && today && <Badge tone="primary">{isPast(m.start) ? 'Ahora' : 'Siguiente'}</Badge>}</p>
              {m.prep && !past && <p className="text-[13px]">{m.prep}</p>}
              <p className={cn('mt-0.5 flex items-center justify-between gap-2 text-xs', m !== next && 'text-muted-foreground')}>
                <span className="tnum flex min-w-0 items-center gap-1">{fmtMinutes(Math.round((at(m.end) - at(m.start)) * 60))}{m.place && <><MapPin size={12} className="ml-1 shrink-0" aria-hidden /><span className="truncate">{m.place}</span></>}</span>
                {otros.length > 0 && <AvatarStack ids={otros.slice(0, 4)} size={18} />}
              </p>
            </div>
          </li>,
        ]
      })}
      {19 - at(items.at(-1)!.end) >= 0.5 && <Libre min={Math.round((19 - at(items.at(-1)!.end)) * 60)} />}
    </ol>
  )
}

const Libre = ({ min }: { min: number }) => (
  <li className="grid grid-cols-[2.75rem_10px_minmax(0,1fr)] gap-x-2.5 text-[13px] text-muted-foreground">
    <span />
    <span aria-hidden className="relative flex justify-center"><span className="absolute inset-y-0 border-l border-dashed border-ring/60" /></span>
    <span className="px-2.5 py-1.5">Libre, {fmtMinutes(min)}</span>
  </li>
)
