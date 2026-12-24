import { ChevronLeft, ChevronRight, PanelLeft, Plus } from 'lucide-react'
import { type MouseEvent as Clic, type PointerEvent as Puntero, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/shared'
import { Button, Card } from '@/components/ui'
import type { Day } from '@/data/types'
import { capital } from '@/lib/format'
import { cn } from '@/lib/utils'
import { putEvents, today, weekdayOf } from '@/state/agenda'
import { useHub } from '@/state/hub'
import { type Base, Editor } from './calendario/Editor'
import { Panel } from './calendario/Panel'
import { type Ghost, HOUR, Mes, Semana } from './calendario/Rejillas'
import { Tarjeta } from './calendario/Tarjeta'
import { atTime, type CalId, type Ev, gap, hhmm, holiday, long, MIN, mondayOf, plus, dayDate, quick, useEvents, whenText } from './calendario/util'
import type { Sitio } from './calendario/Ventana'
import { toDay } from '@/data/build'

type Win = { sitio: Sitio; id?: string; edit?: boolean; base?: Base }
/** Lo elegido en el panel se conserva mientras dura la visita. */
const memo: Record<string, { people: string[]; off: CalId[]; panel: boolean }> = {}

/** Semana o mes con todo lo que tiene fecha. Se pulsa un hueco y se crea; se arrastra y se mueve. */
export default function Calendario() {
  const { me, skinId, actions } = useHub()
  const all = useEvents()
  const [params, setParams] = useSearchParams()
  const key = `${skinId}-${me.id}`
  const [ui, setUi] = useState(() => memo[key] ?? { people: [me.id], off: [], panel: innerWidth >= 1180 })
  memo[key] = ui
  const view = params.get('vista') === 'mes' ? 'mes' : 'semana'
  const asked = params.get('dia')
  const day: Day = asked && /^\d{4}-\d\d-\d\d$/.test(asked) ? asked : today
  const nav = (p: { dia?: Day; vista?: string }) => setParams({ vista: view, dia: day, ...p }, { replace: true })
  const [win, setWin] = useState<Win | null>(null)
  const [ghost, setGhost] = useState<Ghost | null>(null)
  const [draft, setDraft] = useState<{ at: number; min: number } | null>(null)

  const evs = all.filter((e) => !ui.off.includes(e.cal) && (e.cal === 'hito' && !e.who.length ? true : e.who.some((id) => ui.people.includes(id))))
  const from = mondayOf(view === 'mes' ? `${day.slice(0, 7)}-01` : day)
  const days = Array.from({ length: 7 }, (_, i) => plus(from, i))
  const last = new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)), 0).getDate()
  const weeks = Math.ceil((gap(from, `${day.slice(0, 7)}-01`) + last) / 7)
  const step = (n: number) => {
    if (view === 'semana') return nav({ dia: plus(day, innerWidth < 768 ? n : n * 7) })
    const d = dayDate(`${day.slice(0, 7)}-01`); d.setMonth(d.getMonth() + n); nav({ dia: toDay(d) })
  }
  const phone = typeof innerWidth === 'number' && innerWidth < 768
  const title = view === 'mes' || phone ? long(day, { month: 'long', year: 'numeric' }) : `${long(days[0], days[0].slice(0, 7) === days[6].slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' })} a ${long(days[6], { day: 'numeric', month: 'long', year: 'numeric' })}`

  const create = (base: Base, sitio: Sitio) => setWin({ sitio, edit: true, base })
  const createNow = (r: DOMRect) => create({ at: day <= today ? quick()[0].at : atTime(day, '09:00'), min: 30 }, r)
  const open = (e: Ev, r: DOMRect) => setWin({ sitio: r, id: e.id })
  const current = win?.id ? all.find((e) => e.id === win.id) : undefined
  // Si el evento se borra o se deshace con la ventana abierta, la ventana se cierra.
  useEffect(() => { if (win?.id && !current) setWin(null) }, [win, current])

  /** Deja un evento o una tarea en otro momento. */
  const move = (e: Ev, to: { at: number; min: number } | { day: Day }) => {
    const d = 'day' in to ? to.day : toDay(new Date(to.at)), at = 'day' in to ? (e.at === null ? null : atTime(d, hhmm(e.at))) : to.at, min = 'day' in to ? e.min : to.min
    if (d === e.day && at === e.at && min === e.min) return
    const msg = { text: e.task ? 'Tarea movida' : min !== e.min ? 'Duración cambiada' : 'Evento movido', detail: `${e.title} · ${whenText({ ...e, day: d, last: plus(d, gap(e.day, e.last)), at, min })}` }
    if (e.task) actions.saveCalendar((o) => ({ patches: { ...o.patches, [`task:${e.id}`]: { ...o.patches[`task:${e.id}`], due: d, time: at === null ? undefined : hhmm(at), ...(at === null ? {} : { estimateMin: min }) } } }), msg)
    else if (e.item) {
      const s = at ?? dayDate(d).getTime(), allDay = at === null
      actions.saveCalendar((o) => putEvents(o, [{ ...e.item!, start: new Date(s).toISOString(), end: new Date(allDay ? dayDate(plus(d, gap(e.day, e.last) + 1)).getTime() : s + min * MIN).toISOString(), allDay: allDay || undefined, weekday: weekdayOf(new Date(s), allDay) }]), msg)
    }
  }

  // Ratón: arrastrar en un hueco elige cuánto dura; arrastrar un evento lo mueve, y su borde de abajo lo alarga.
  const live = useRef({ all, move, create })
  live.current = { all, move, create }
  const skip = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const timeAt = (c: HTMLElement, y: number, snap = 15) => Math.max(0, Math.min(24 * 60 - snap, Math.floor(((y - c.getBoundingClientRect().top) / HOUR) * 60 / snap) * snap))
  const msAt = (c: HTMLElement, m: number) => atTime(c.dataset.horas!, '00:00') + m * MIN
  const near = (x: number, y: number, q: string) => document.elementsFromPoint(x, y).map((n) => n.closest<HTMLElement>(q)).find((n) => n && box.current?.contains(n)) ?? null
  const down = (p: Puntero) => {
    skip.current = false
    if (p.button || p.pointerType !== 'mouse') return
    const t = p.target as HTMLElement, hit = t.closest<HTMLElement>('[data-ev]'), col = t.closest<HTMLElement>('[data-horas]')
    const ev = hit && live.current.all.find((e) => e.id === hit.dataset.ev)
    if (hit ? !ev?.mine || ev.item?.private && !ev.who.includes(me.id) : !col) return
    const x0 = p.clientX, y0 = p.clientY, grab = hit && ev!.at !== null ? y0 - hit.getBoundingClientRect().top : 0, size = !!t.closest('[data-asa]')
    let on = false, g: Ghost | null = null
    const mv = (m: PointerEvent) => {
      if (!on && Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return
      on = true
      m.preventDefault()
      if (!ev) {
        const a = timeAt(col!, y0, 30), b = timeAt(col!, m.clientY, 30)
        g = { at: msAt(col!, Math.min(a, b)), min: Math.abs(a - b) + 30 }
      } else if (size) {
        const c = hit!.closest<HTMLElement>('[data-horas]')!, end = msAt(c, timeAt(c, m.clientY) + 15)
        g = { id: ev.id, at: ev.at!, min: Math.max(15, Math.round((end - ev.at!) / MIN)) }
      } else {
        const c = near(m.clientX, m.clientY, '[data-dia],[data-horas]')
        g = !c ? null : c.dataset.horas ? { id: ev.id, at: msAt(c, timeAt(c, m.clientY - grab + 4)), min: ev.at === null ? 30 : ev.min } : { id: ev.id, at: 0, min: 0, allDay: c.dataset.dia }
      }
      setGhost(g)
    }
    const end = (m: PointerEvent) => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); removeEventListener('keydown', esc)
      setGhost(null)
      if (!on) return
      skip.current = true
      setTimeout(() => { skip.current = false }, 0)
      if (!g || m.type === 'pointercancel') return
      if (ev) live.current.move(ev, g.allDay ? { day: g.allDay } : { at: g.at, min: g.min })
      else { const r = col!.getBoundingClientRect(), y = r.top + ((g.at - msAt(col!, 0)) / MIN / 60) * HOUR; live.current.create({ at: g.at, min: g.min }, { left: r.left, right: r.right, top: y, bottom: y }) }
    }
    const esc = (k: KeyboardEvent) => { if (k.key === 'Escape') { g = null; end(new PointerEvent('pointercancel')) } }
    addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('keydown', esc)
  }
  /** Un clic en un hueco crea ahí mismo. */
  const click = (c: Clic) => {
    const t = c.target as HTMLElement
    if (skip.current || t.closest('button')) return
    const h = t.closest<HTMLElement>('[data-horas]'), d = t.closest<HTMLElement>('[data-dia]')
    if (h) { const r = h.getBoundingClientRect(), m = timeAt(h, c.clientY, 30); create({ at: msAt(h, m), min: 30 }, { left: r.left, right: r.right, top: r.top + (m / 60) * HOUR, bottom: c.clientY }) }
    else if (d) {
      if (view === 'mes' && innerWidth < 768) return nav({ vista: 'semana', dia: d.dataset.dia! })
      create({ at: d.dataset.dia === today && view === 'mes' ? quick()[0].at : atTime(d.dataset.dia!, '09:00'), min: 30, allDay: view === 'semana' }, d.getBoundingClientRect())
    }
  }
  const common = { evs, day, people: ui.people, showHoliday: !ui.off.includes('festivo'), ghost: ghost ?? draft, open }
  return (
    <>
      <PageHeader title="Calendario" />
      <Card className="flex flex-col overflow-hidden lg:h-[calc(100dvh-10.5rem)] lg:min-h-[34rem] lg:flex-row" data-calendario>
        {ui.panel && <Panel day={day} week={view === 'semana'} evs={evs} people={ui.people} setPeople={(people) => setUi({ ...ui, people })} off={ui.off} setOff={(off) => setUi({ ...ui, off })} go={(d) => nav({ dia: d })} create={createNow} />}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2.5">
            <Button variant="ghost" size="icon" aria-label="Calendarios y personas" title="Calendarios y personas" aria-pressed={ui.panel} onClick={() => setUi({ ...ui, panel: !ui.panel })}><PanelLeft size={18} /></Button>
            <Button variant="outline" onClick={() => nav({ dia: today })}>Hoy</Button>
            <span className="flex"><Button variant="ghost" size="icon" aria-label="Anterior" onClick={() => step(-1)}><ChevronLeft size={18} /></Button><Button variant="ghost" size="icon" aria-label="Siguiente" onClick={() => step(1)}><ChevronRight size={18} /></Button></span>
            <h2 aria-live="polite" className="mr-auto text-lg max-md:order-1 max-md:text-base">{capital(title)}{phone && view === 'semana' && holiday(day) ? ` · ${holiday(day)}` : ''}</h2>
            <span role="group" aria-label="Vista" className="flex max-md:order-1 rounded-lg border bg-muted p-0.5">{(['semana', 'mes'] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => nav({ vista: v })} className={cn('h-9 rounded-md px-3 text-sm font-medium max-sm:px-2.5', view === v ? 'bg-card shadow-card' : 'text-soft')}>{capital(v)}</button>)}</span>
            <Button className={cn('max-md:ml-auto max-sm:size-10 max-sm:px-0', ui.panel && 'lg:hidden')} aria-label="Crear" onClick={(e) => createNow(e.currentTarget.getBoundingClientRect())}><Plus size={17} aria-hidden /><span className="max-sm:hidden">Crear</span></Button>
          </div>
          <div ref={box} onPointerDown={down} onClick={click} onDragStart={(e) => e.preventDefault()} className="flex h-[70dvh] min-h-0 flex-col select-none lg:h-auto lg:flex-1">
            {view === 'mes' ? <Mes {...common} from={from} weeks={weeks} go={(d) => nav({ vista: 'semana', dia: d })} /> : <Semana {...common} days={days} go={(d) => nav({ dia: d })} />}
          </div>
        </div>
      </Card>
      {win && (win.edit ? (
        <Editor key={win.id ?? 'nuevo'} ev={current} base={win.base!} sitio={win.sitio} onClose={() => setWin(null)} onGhost={setDraft} onSaved={(d, cal) => { nav({ dia: d }); if (ui.off.includes(cal)) setUi({ ...ui, off: ui.off.filter((x) => x !== cal) }) }} />
      ) : current && (
        <Tarjeta ev={current} sitio={win.sitio} onClose={() => setWin(null)}
          onEdit={() => setWin({ ...win, edit: true, base: { at: current.at ?? dayDate(current.day).getTime(), min: current.at === null ? 30 : current.min, allDay: current.at === null } })}
          onCopy={() => setWin({ sitio: win.sitio, edit: true, base: { at: current.at ?? dayDate(current.day).getTime(), min: current.at === null ? 30 : current.min, allDay: current.at === null, from: current } })} />
      ))}
    </>
  )
}
