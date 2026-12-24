import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type DragEvent, type MouseEvent, useEffect, useRef, useState } from 'react'
import { KIND_ICON, useAbrir } from '@/components/acciones/Acciones'
import { Avatar, PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { toDay } from '@/data/build'
import type { Day } from '@/data/types'
import { capital, fmtLong } from '@/lib/format'
import { team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { addDay, type Item, startOf, useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { useWide } from './slack/util'

const H0 = 8, H1 = 20, ALTO = 50
const two = (n: number) => String(n).padStart(2, '0')
const asDate = (d: Day) => new Date(`${d}T12:00:00`)
const monday = (d: Day) => addDay(d, -((asDate(d).getDay() + 6) % 7))
const hours = (i: Item) => { const d = startOf(i)!; return d.getHours() + d.getMinutes() / 60 }

/** Las que coinciden se reparten el ancho. */
function lanes(rows: Item[]) {
  const out: { i: Item; lane: number; of: number }[] = []
  let group: { i: Item; lane: number }[] = [], end = 0
  const close = () => { const of = Math.max(0, ...group.map((g) => g.lane)) + 1; group.forEach((g) => out.push({ ...g, of })); group = [] }
  for (const i of rows) {
    const s = hours(i), e = s + Math.max(30, i.min) / 60
    if (s >= end) { close(); end = 0 }
    let lane = 0
    while (group.some((g) => g.lane === lane && hours(g.i) + Math.max(30, g.i.min) / 60 > s)) lane++
    group.push({ i, lane })
    end = Math.max(end, e)
  }
  close()
  return out
}

export default function Calendario() {
  const { ds, me } = useHub()
  const { items, find, move } = useAcciones()
  const { abrir, crear } = useAbrir()
  const wide = useWide()
  const today = toDay(new Date())
  const [view, setView] = useState<'semana' | 'mes'>('semana')
  const [at, setAt] = useState<Day>(today)
  const [who, setWho] = useState<string[]>([me.id])
  const grid = useRef<HTMLDivElement>(null)
  useEffect(() => { if (grid.current) grid.current.scrollTop = ALTO * 0.75 }, [view])
  const rows = items.filter((i) => i.day && i.who.some((w) => who.includes(w)) && !(i.kind === 'tarea' && i.done))
  const of = (d: Day) => rows.filter((i) => i.day === d)
  const first = monday(at)
  const month = `${at.slice(0, 7)}-01`
  const week = Array.from({ length: 7 }, (_, k) => addDay(first, k))
  const days = view === 'semana' ? (wide ? week : [at]) : Array.from({ length: Math.ceil((((asDate(month).getDay() + 6) % 7) + new Date(Number(at.slice(0, 4)), Number(at.slice(5, 7)), 0).getDate()) / 7) * 7 }, (_, k) => addDay(monday(month), k))
  const fmt = (o: Intl.DateTimeFormatOptions) => (d: Day) => new Intl.DateTimeFormat('es-ES', o).format(asDate(d))
  const title = view === 'mes' ? capital(fmt({ month: 'long', year: 'numeric' })(at)) : `${fmt(week[0].slice(5, 7) === week[6].slice(5, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' })(week[0])} a ${fmt({ day: 'numeric', month: 'long', year: 'numeric' })(week[6])}`
  const step = (k: number) => setAt(view === 'mes' ? toDay(new Date(Number(at.slice(0, 4)), Number(at.slice(5, 7)) - 1 + k, 1)) : addDay(at, 7 * k))
  const hourAt = (e: { currentTarget: Element; clientY: number }, less = 0) => { const h = Math.max(H0, Math.min(H1 - 0.5, Math.floor(((e.clientY - less - e.currentTarget.getBoundingClientRect().top) / ALTO + H0) * 2) / 2)); return `${two(Math.floor(h))}:${h % 1 ? '30' : '00'}` }
  const free = (e: MouseEvent) => !(e.target as Element).closest('button')
  const drop = (d: Day, timed: boolean) => (e: DragEvent) => {
    e.preventDefault()
    const [id, grab] = e.dataTransfer.getData('text/plain').split('|')
    const i = find(id)
    if (i) move(i, d, timed ? hourAt(e, i.time ? Number(grab) : 0) : i.time && view === 'mes' ? i.time : undefined)
  }
  const drag = (i: Item) => ({ draggable: true, onDragStart: (e: DragEvent) => e.dataTransfer.setData('text/plain', `${i.id}|${e.clientY - e.currentTarget.getBoundingClientRect().top}`) })
  const over = (e: DragEvent) => e.preventDefault()
  const tone = (i: Item) => (i.done ? 'bg-muted text-soft' : i.kind === 'tarea' ? 'bg-primary-soft text-primary' : 'bg-primary text-primary-foreground')
  const pill = (i: Item) => { const I = KIND_ICON[i.kind]; return <button key={i.id} type="button" {...drag(i)} title={i.title} onClick={() => abrir(i.id)} className={cn('flex w-full min-w-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-left text-xs font-medium', tone(i))}><I size={11} className="shrink-0" aria-hidden /><span className="truncate">{i.time && <span className="tnum font-normal">{i.time} </span>}{i.title}</span></button> }
  const now = new Date()
  const y = (now.getHours() + now.getMinutes() / 60 - H0) * ALTO
  const cols = { gridTemplateColumns: `3.25rem repeat(${days.length}, minmax(0, 1fr))` }
  return (
    <>
      <PageHeader title="Calendario" />
      <section className="rounded-xl border bg-card p-3 shadow-card sm:p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setAt(today)}>Hoy</Button>
          <Button variant="ghost" size="icon-sm" aria-label="Anterior" onClick={() => step(-1)}><ChevronLeft size={18} /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Siguiente" onClick={() => step(1)}><ChevronRight size={18} /></Button>
          <h2 aria-live="polite" className="mr-auto text-base sm:text-lg">{title}</h2>
          <div role="group" aria-label="Personas" className="flex gap-1">{team(ds).map((p) => { const on = who.includes(p.id); return <button key={p.id} type="button" aria-pressed={on} aria-label={p.name} title={p.name} onClick={() => setWho(on ? who.filter((x) => x !== p.id) : [...who, p.id])} className={cn('rounded-full p-0.5 transition-opacity', on ? 'ring-2 ring-primary' : 'opacity-45 hover:opacity-100')}><Avatar person={p} size={28} /></button> })}</div>
          <div role="group" aria-label="Vista" className="flex rounded-lg bg-muted p-0.5">{(['semana', 'mes'] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn('h-8 rounded-md px-3 text-[13px] font-medium', view === v ? 'bg-card shadow-sm' : 'text-soft')}>{capital(v)}</button>)}</div>
        </div>
        {view === 'semana' ? (
          <>
            {!wide && <div className="mb-2 grid grid-cols-7">{week.map((d) => <button key={d} type="button" aria-pressed={d === at} aria-label={fmtLong(d)} onClick={() => setAt(d)} className={cn('flex flex-col items-center rounded-lg py-1.5 text-xs', d === at ? 'bg-primary-soft text-primary' : 'text-muted-foreground')}>{fmt({ weekday: 'narrow' })(d)}<span className={cn('tnum grid size-7 place-items-center rounded-full text-sm font-semibold', d === today && 'bg-primary text-primary-foreground')}>{Number(d.slice(8))}</span></button>)}</div>}
            {wide && <div className="grid overflow-hidden border-b [scrollbar-gutter:stable]" style={cols}><span />{days.map((d) => <p key={d} className="pb-1.5 text-center text-xs text-muted-foreground">{fmt({ weekday: 'short' })(d)}<span className={cn('tnum mx-auto grid size-8 place-items-center rounded-full font-heading text-base font-semibold text-foreground', d === today && 'bg-primary text-primary-foreground')}>{Number(d.slice(8))}</span></p>)}</div>}
            <div className="grid overflow-hidden border-b [scrollbar-gutter:stable]" style={cols}>
              <span className="pt-1.5 pr-2 text-right text-[11px] leading-tight text-muted-foreground">Todo el día</span>
              {days.map((d) => <div key={d} data-dia={d} onDragOver={over} onDrop={drop(d, false)} onClick={(e) => free(e) && crear({ day: d })} className="min-h-9 cursor-pointer space-y-0.5 border-l p-1 hover:bg-muted/50">{of(d).filter((i) => !i.time).map(pill)}</div>)}
            </div>
            <div ref={grid} className="grid overflow-y-auto [scrollbar-gutter:stable] lg:h-[calc(100dvh-20.5rem)] lg:min-h-96" style={cols}>
              <div>{Array.from({ length: H1 - H0 }, (_, k) => <span key={k} style={{ height: ALTO }} className="tnum block -translate-y-2 pr-2 text-right text-[11px] text-muted-foreground">{k ? `${H0 + k}:00` : ''}</span>)}</div>
              {days.map((d) => (
                <div key={d} data-col={d} onDragOver={over} onDrop={drop(d, true)} onClick={(e) => free(e) && crear({ kind: 'reunion', day: d, time: hourAt(e) })} className="relative cursor-pointer border-l hover:bg-muted/40" style={{ height: ALTO * (H1 - H0), backgroundImage: `repeating-linear-gradient(to bottom, var(--border) 0 1px, transparent 1px ${ALTO}px)` }}>
                  {d === today && y > 0 && y < ALTO * (H1 - H0) && <span aria-hidden className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-bad" style={{ top: y }} />}
                  {lanes(of(d).filter((i) => i.time)).map(({ i, lane, of: total }) => {
                    const h = Math.max(24, (i.min / 60) * ALTO - 2), I = KIND_ICON[i.kind]
                    return (
                      <button key={i.id} type="button" {...drag(i)} title={`${i.time} ${i.title}`} onClick={() => abrir(i.id)} className={cn('absolute flex flex-col justify-start overflow-hidden rounded-md px-1.5 py-0.5 text-left text-xs leading-tight font-medium ring-1 ring-card', tone(i))} style={{ top: Math.max(0, Math.min(H1 - H0 - 0.5, hours(i) - H0)) * ALTO, height: h, left: `${(lane / total) * 100}%`, width: `calc(${100 / total}% - 3px)` }}>
                        <span className={cn(h < 40 && 'truncate')}><I size={11} className="mr-1 inline align-[-1px]" aria-hidden />{i.title}</span>{h >= 40 && <span className="tnum block font-normal opacity-90">{i.time}</span>}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-7 border-t border-l">
            {days.map((d) => {
              const l = of(d)
              return (
                <div key={d} data-dia={d} onDragOver={over} onDrop={drop(d, false)} onClick={(e) => { if (!free(e)) return; if (wide) crear({ day: d }); else { setAt(d); setView('semana') } }} className={cn('min-h-14 cursor-pointer space-y-0.5 border-r border-b p-1 hover:bg-muted/50 lg:min-h-26', d.slice(0, 7) !== at.slice(0, 7) && 'bg-muted/40 text-muted-foreground')}>
                  <button type="button" aria-label={`Ver la semana del ${fmtLong(d)}`} onClick={() => { setAt(d); setView('semana') }} className={cn('tnum grid size-6 place-items-center rounded-full text-[13px] font-semibold hover:bg-muted', d === today && 'bg-primary text-primary-foreground hover:bg-primary')}>{Number(d.slice(8))}</button>
                  {wide ? l.slice(0, 3).map(pill) : l.length > 0 && <span aria-hidden className="mx-auto block size-1.5 rounded-full bg-primary" />}
                  {wide && l.length > 3 && <span className="block px-1.5 text-xs font-medium text-primary">{l.length - 3} más</span>}
                </div>
              )
            })}
          </div>
        )}
        <p className="mt-2.5 text-right text-[13px] text-muted-foreground max-lg:hidden">Pulsa un hueco para crear. Arrastra para cambiar de día u hora.</p>
      </section>
    </>
  )
}
