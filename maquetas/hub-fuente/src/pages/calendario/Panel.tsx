import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { Avatar } from '@/components/shared'
import { Button } from '@/components/ui'
import type { Day } from '@/data/types'
import { capital } from '@/lib/format'
import { cn } from '@/lib/utils'
import { today } from '@/state/agenda'
import { useHub } from '@/state/hub'
import { CALS, type CalId, dayDate, type Ev, long, mondayOf, onDay, plus } from './util'

function Casilla({ on, onChange, dot, children }: { on: boolean; onChange: () => void; dot: string; children: ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={onChange} className="flex min-h-8 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm hover:bg-muted max-lg:min-h-11">
      <span aria-hidden className={cn('grid size-4.5 shrink-0 place-items-center rounded-[5px]', on ? `${dot} text-white` : 'border-2 border-input')}>{on && <Check size={13} strokeWidth={3} />}</span>
      {children}
    </button>
  )
}

/** Izquierda del calendario: crear, un mes pequeño, las personas y qué calendarios se ven. */
export function Panel({ day, week, evs, people, setPeople, off, setOff, go, create }: { day: Day; week: boolean; evs: Ev[]; people: string[]; setPeople: (v: string[]) => void; off: CalId[]; setOff: (v: CalId[]) => void; go: (d: Day) => void; create: (r: DOMRect) => void }) {
  const { ds, me, modules } = useHub()
  const [month, setMonth] = useState(day.slice(0, 7))
  useEffect(() => setMonth(day.slice(0, 7)), [day])
  const first = `${month}-01`, from = mondayOf(first)
  const move = (n: number) => { const d = dayDate(first); d.setMonth(d.getMonth() + n); setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`) }
  const flip = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x])
  const team = ds.people.filter((p) => !p.isAgent).sort((a, b) => Number(b.id === me.id) - Number(a.id === me.id))
  return (
    <aside aria-label="Calendarios y personas" className="border-b p-4 lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0">
      <Button className="mb-4 w-full max-lg:hidden" onClick={(e) => create(e.currentTarget.getBoundingClientRect())}><Plus size={16} aria-hidden />Crear</Button>
      <div className="max-lg:mx-auto max-lg:max-w-sm">
        <div className="mb-1 flex items-center"><p className="mr-auto pl-2 text-sm font-semibold">{capital(long(first, { month: 'long', year: 'numeric' }))}</p><Button variant="ghost" size="icon-sm" aria-label="Mes anterior" onClick={() => move(-1)}><ChevronLeft size={16} /></Button><Button variant="ghost" size="icon-sm" aria-label="Mes siguiente" onClick={() => move(1)}><ChevronRight size={16} /></Button></div>
        <div className="grid grid-cols-7 text-center text-xs">
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <span key={d} aria-hidden className="py-1 text-muted-foreground">{d}</span>)}
          {Array.from({ length: 42 }, (_, i) => plus(from, i)).map((d) => (
            <button key={d} type="button" aria-label={long(d)} aria-current={d === today ? 'date' : undefined} onClick={() => go(d)} className={cn('py-0.5', week && mondayOf(d) === mondayOf(day) && 'bg-primary-soft first:rounded-l-full')}>
              <span className={cn('tnum relative mx-auto grid size-7 place-items-center rounded-full', d === today ? 'bg-primary font-semibold text-primary-foreground' : d.slice(0, 7) !== month ? 'text-muted-foreground/70 hover:bg-muted' : 'hover:bg-muted', d === day && d !== today && 'ring-2 ring-primary')}>
                {Number(d.slice(8))}
                {onDay(evs, d).length > 0 && <span aria-hidden className={cn('absolute bottom-0.5 size-1 rounded-full', d === today ? 'bg-primary-foreground' : 'bg-primary')} />}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:max-lg:grid-cols-2">
        <section>
          <h2 className="mb-1 px-2 font-sans text-[13px] font-semibold tracking-normal text-soft">Personas</h2>
          {team.map((p) => <Casilla key={p.id} on={people.includes(p.id)} onChange={() => setPeople(flip(people, p.id))} dot="bg-primary"><Avatar person={p} size={22} /><span className="truncate">{p.id === me.id ? 'Tú' : p.name}</span></Casilla>)}
        </section>
        <section>
          <h2 className="mb-1 px-2 font-sans text-[13px] font-semibold tracking-normal text-soft">Calendarios</h2>
          {CALS.filter((c) => (c.id !== 'publicacion' || modules.trafico) && (c.id !== 'ficha' || modules.clientes || modules.leads)).map((c) => <Casilla key={c.id} on={!off.includes(c.id)} onChange={() => setOff(flip(off, c.id))} dot={c.dot}><span className="truncate">{c.label}</span></Casilla>)}
        </section>
      </div>
    </aside>
  )
}
