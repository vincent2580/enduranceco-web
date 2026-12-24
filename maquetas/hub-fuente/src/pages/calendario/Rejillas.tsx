import { Bell, CircleCheck, Lock, Repeat } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { KIND_ICON } from '@/components/acciones/Acciones'
import { AvatarStack } from '@/components/shared'
import type { Day } from '@/data/types'
import { cn } from '@/lib/utils'
import { today } from '@/state/agenda'
import type { Kind } from '@/state/tareas'
import { useHub } from '@/state/hub'
import { calOf, dayDate, type Ev, hhmm, holiday, lanes, long, MIN, onDay, plus } from './util'

/** Alto de una hora, en píxeles. */
export const HOUR = 52
export interface Ghost { at: number; min: number; id?: string; allDay?: Day }
interface Common { evs: Ev[]; day: Day; people: string[]; showHoliday: boolean; ghost: Ghost | null; open: (e: Ev, r: DOMRect) => void; go: (d: Day) => void }

const Fiesta = ({ d, on }: { d: Day; on: boolean }) => (on && holiday(d) ? <span className="block truncate rounded-[5px] bg-signal/25 px-1.5 text-xs leading-5 font-medium" title={`Festivo nacional: ${holiday(d)}`}>{holiday(d)}</span> : null)

const Icono = ({ kind }: { kind: Kind }) => { const I = KIND_ICON[kind]; return <I size={12} className="shrink-0" aria-hidden /> }
function useLook() {
  const { me } = useHub()
  return (e: Ev, ghost: Ghost | null) => cn(calOf(e.cal).look, e.done && 'opacity-60', e.acc?.responses?.[me.id] === 'no' && 'line-through opacity-55', ghost?.id === e.id && 'opacity-35')
}
/** Evento en una sola línea: todo el día y vista de mes. */
function Linea({ e, ghost, open }: { e: Ev; ghost: Ghost | null; open: Common['open'] }) {
  const look = useLook()
  return (
    <button type="button" data-ev={e.id} onClick={(x) => open(e, x.currentTarget.getBoundingClientRect())} className={cn('flex w-full min-w-0 items-center gap-1 rounded-[5px] border-l-[3px] px-1.5 text-left text-xs leading-5 font-medium hover:brightness-95', look(e, ghost))}>
      {e.acc && (e.done ? <CircleCheck size={12} className="shrink-0" aria-label="Hecha" /> : <Icono kind={e.acc.kind} />)}
      {e.at !== null && <span className="tnum shrink-0 font-normal">{hhmm(e.at)}</span>}
      <span className={cn('truncate', e.done && 'line-through')}>{e.title}</span>
    </button>
  )
}

export function Semana({ evs, day, people, showHoliday, ghost, open, go, days }: Common & { days: Day[] }) {
  const look = useLook()
  const box = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t) }, [])
  useEffect(() => { box.current!.scrollTop = 7.6 * HOUR }, [])
  const top = (ms: number) => (new Date(ms).getHours() + new Date(ms).getMinutes() / 60) * HOUR
  const col = (d: Day) => d !== day && 'max-md:hidden'
  const grid = 'grid grid-cols-[3rem_minmax(0,1fr)] md:grid-cols-[3.25rem_repeat(7,minmax(0,1fr))]'
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-rejilla>
        {/* Días y «Todo el día», fijos arriba y dentro de la misma caja: así cuadran con las columnas. */}
        <div className="sticky top-0 z-30 bg-card">
          <div className="grid grid-cols-7 border-b md:grid-cols-[3.25rem_repeat(7,minmax(0,1fr))]">
            <span className="max-md:hidden" />
            {days.map((d) => (
              <button key={d} type="button" onClick={() => go(d)} aria-label={long(d)} aria-current={d === today ? 'date' : undefined} className="grid justify-items-center gap-0.5 py-2 text-xs text-muted-foreground hover:bg-muted">
                {dayDate(d).toLocaleDateString('es-ES', { weekday: 'short' })}
                <span className={cn('tnum grid size-8 place-items-center rounded-full font-heading text-lg font-semibold', d === today ? 'bg-primary text-primary-foreground' : 'text-foreground', d === day && d !== today && 'max-md:ring-2 max-md:ring-primary')}>{Number(d.slice(8))}</span>
              </button>
            ))}
          </div>
        <div className={cn(grid, 'border-b')}>
          <span className="py-1.5 pr-1 text-right text-[11px] leading-4 text-muted-foreground">Todo el día</span>
          {days.map((d) => (
            <div key={d} data-dia={d} className={cn('min-h-9 min-w-0 cursor-pointer space-y-0.5 border-l p-1 pb-3', col(d), ghost?.allDay === d && 'bg-primary-soft')}>
              <Fiesta d={d} on={showHoliday} />
              {onDay(evs, d).filter((e) => e.at === null).map((e) => <Linea key={e.id} e={e} ghost={ghost} open={open} />)}
            </div>
          ))}
        </div>
        </div>
        <div className={cn(grid, 'relative')} style={{ height: 24 * HOUR }}>
          <div aria-hidden className="relative">{Array.from({ length: 23 }, (_, i) => <span key={i} className="tnum absolute right-1.5 -translate-y-1/2 text-[11px] text-muted-foreground" style={{ top: (i + 1) * HOUR }}>{`${i + 1}:00`}</span>)}</div>
          {days.map((d) => (
            <div key={d} data-horas={d} className={cn('relative min-w-0 cursor-pointer border-l', col(d), dayDate(d).getDay() % 6 === 0 && 'bg-muted/40')} style={{ backgroundImage: 'linear-gradient(to bottom, var(--border) 1px, transparent 1px)', backgroundSize: `100% ${HOUR}px` }}>
              {lanes(evs.filter((e) => e.at !== null && e.day === d)).map(({ e, col: c, of }) => {
                const h = Math.max(22, (e.min / 60) * HOUR - 2)
                return (
                  <button
                    key={e.id} type="button" data-ev={e.id} onClick={(x) => open(e, x.currentTarget.getBoundingClientRect())} title={e.title}
                    className={cn('absolute z-10 flex touch-manipulation overflow-hidden rounded-[5px] border-l-[3px] px-1.5 text-left text-xs leading-4 outline-1 outline-card hover:brightness-95 focus-visible:z-20', h < 38 ? 'items-center gap-1.5' : 'flex-col py-1', look(e, ghost))}
                    style={{ top: top(e.at!), height: Math.min(h, 24 * HOUR - top(e.at!)), left: `${(c / of) * 100}%`, width: `calc(${100 / of}% - 3px)` }}
                  >
                    <span className={cn('flex min-w-0 items-center gap-1 font-semibold', h < 38 && 'flex-1', e.done && 'line-through')}>{e.acc && (e.done ? <CircleCheck size={12} className="shrink-0" aria-label="Hecha" /> : <Icono kind={e.acc.kind} />)}{e.acc?.private && <Lock size={11} className="shrink-0" aria-label="Privado" />}<span className={h < 60 ? 'truncate' : 'line-clamp-2'}>{e.title}</span></span>
                    <span className={cn('tnum flex shrink-0 items-center gap-1', of > 1 && h < 38 && 'hidden')}>{hhmm(e.at!)}{!!e.acc?.notify?.length && <Bell size={10} aria-label="Con aviso" />}{e.acc?.series && <Repeat size={10} aria-label="Se repite" />}</span>
                    {people.length > 1 && h > 60 && <span className="mt-auto"><AvatarStack ids={e.who.slice(0, 4)} size={16} /></span>}
                    {e.mine && !e.acc?.private && <span data-asa aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize max-md:hidden" />}
                  </button>
                )
              })}
              {ghost && !ghost.allDay && dayOf(ghost.at) === d && <div aria-hidden data-fantasma className="pointer-events-none absolute inset-x-0.5 z-20 rounded-md border-2 border-primary bg-primary/85 px-1.5 text-xs leading-5 font-semibold text-primary-foreground shadow-lg" style={{ top: top(ghost.at), height: Math.max(20, (ghost.min / 60) * HOUR - 2) }}>{hhmm(ghost.at)} a {hhmm(ghost.at + ghost.min * MIN)}</div>}
              {d === today && <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-bad before:absolute before:-top-1 before:-left-1.5 before:size-2.5 before:rounded-full before:bg-bad" style={{ top: top(now) }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
const dayOf = (ms: number): Day => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export function Mes({ evs, day, showHoliday, ghost, open, go, from, weeks }: Common & { from: Day; weeks: number }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-7 border-b text-center text-xs text-muted-foreground">{['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map((d) => <span key={d} className="py-2">{d}</span>)}</div>
      <div className="grid min-h-0 flex-1 grid-cols-7 gap-px overflow-y-auto bg-border" style={{ gridTemplateRows: `repeat(${weeks}, minmax(5.75rem, 1fr))` }}>
        {Array.from({ length: weeks * 7 }, (_, i) => plus(from, i)).map((d) => {
          const l = onDay(evs, d), room = holiday(d) && showHoliday ? 2 : 3
          return (
            <div key={d} data-dia={d} className={cn('min-w-0 cursor-pointer space-y-0.5 bg-card p-1', d.slice(0, 7) !== day.slice(0, 7) && 'bg-muted', ghost?.allDay === d && 'bg-primary-soft')}>
              <button type="button" onClick={() => go(d)} aria-label={`${long(d)}: ver la semana`} className={cn('tnum grid size-6 place-items-center rounded-full text-xs font-medium max-md:mx-auto', d === today ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>{Number(d.slice(8))}</button>
              <div className="space-y-0.5 max-md:hidden">
                <Fiesta d={d} on={showHoliday} />
                {l.slice(0, l.length > room ? room - 1 : room).map((e) => <Linea key={e.id} e={e} ghost={ghost} open={open} />)}
                {l.length > room && <button type="button" onClick={() => go(d)} className="w-full rounded-md px-1.5 text-left text-xs leading-5 font-medium text-soft hover:bg-muted">{l.length - room + 1} más</button>}
              </div>
              <div aria-hidden className="flex justify-center gap-0.5 md:hidden">{l.slice(0, 4).map((e) => <span key={e.id} className={cn('size-1.5 rounded-full', calOf(e.cal).dot)} />)}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
