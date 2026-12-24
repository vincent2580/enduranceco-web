import { AlignLeft, Bell, Briefcase, CalendarSearch, ChevronDown, Clock, Lock, Mail, MapPin, Repeat, Users, Video, X } from 'lucide-react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Button, Input, Textarea } from '@/components/ui'
import { toDay } from '@/data/build'
import type { CalendarItem, Day, Task } from '@/data/types'
import { capital } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { dropEvents, putEvents, weekdayOf } from '@/state/agenda'
import { nextTaskId } from '@/state/overlay'
import { atTime, clashes, dayDate, type Ev, firstFree, gap, hhmm, holiday, long, MIN, NOTICES, plus, quick, shortNameOf, useEvents, whenText } from './util'
import { chip, Linea, type Sitio, Ventana } from './Ventana'

type Mode = 'evento' | 'tarea' | 'reservado'
export interface Base { at: number; min: number; allDay?: boolean; from?: Ev }
const REPEAT = [['0', 'No se repite'], ['1', 'Cada día'], ['5', 'De lunes a viernes'], ['7', 'Cada semana'], ['14', 'Cada dos semanas']]
const COUNT: Record<string, number> = { 1: 10, 5: 10, 7: 8, 14: 6 }
const uid = () => `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const time = 'h-10 rounded-lg border border-input bg-card px-2.5 text-sm hover:bg-muted'

/** Crear o editar. A la vista, lo básico. Lo demás, en «Más opciones». */
export function Editor({ ev, base, sitio, onClose, onGhost, onSaved }: { ev?: Ev; base: Base; sitio: Sitio; onClose: () => void; onGhost: (g: { at: number; min: number } | null) => void; onSaved: (day: Day, cal: Ev['cal']) => void }) {
  const { ds, me, actions } = useHub()
  const evs = useEvents()
  const src = ev ?? base.from
  const it = src?.item, tk = src?.task
  const inner = ds.projects.find((p) => p.orgId === null)!
  const [f, setF] = useState(() => {
    const d = new Date(base.at), day = toDay(d)
    const end = base.at + base.min * MIN
    return {
      mode: (tk ? 'tarea' : it && (it.kind === 'foco' || it.kind === 'personal') ? 'reservado' : 'evento') as Mode,
      title: src?.title ?? '', day, last: src && src.at === null ? plus(day, gap(src.day, src.last)) : day,
      from: hhmm(base.at), to: toDay(new Date(end)) === day ? hhmm(end) : '23:59', dur: base.min, allDay: !!base.allDay,
      who: src ? src.who : [me.id], link: tk ? `p:${tk.projectId}` : it?.projectId ? `p:${it.projectId}` : it?.orgId ? `o:${it.orgId}` : '',
      call: it ? it.call ?? it.place === 'Videollamada' : false, place: it && it.place !== 'Videollamada' ? it.place : '', notes: it?.prep ?? tk?.notes ?? '',
      guests: it?.guests?.join(', ') ?? '', notify: it?.notify ?? [10], private: it?.private ?? false, repeat: '0', next: false,
    }
  })
  const [more, setMore] = useState(!!(it?.guests?.length || it?.private))
  const dirty = useRef(false)
  const title = useRef<HTMLInputElement>(null)
  const set = (p: Partial<typeof f>) => { dirty.current = true; setF((x) => ({ ...x, ...p })) }
  useEffect(() => { if (!ev || innerWidth >= 768) title.current?.focus() }, [])

  const task = f.mode === 'tarea'
  const at = f.day ? atTime(f.day, f.allDay ? '00:00' : f.from || '00:00') : NaN
  const min = f.allDay ? (gap(f.day, f.last || f.day) + 1) * 1440 : f.to ? (atTime(f.day, f.to) - at) / MIN : 0
  const start = (ms: number) => {
    const d = toDay(new Date(ms)), end = ms + f.dur * MIN
    set({ allDay: false, day: d, last: d, from: hhmm(ms), to: toDay(new Date(end)) === d ? hhmm(end) : '23:59' })
  }
  const show = !ev && !f.allDay && at && min > 0
  useEffect(() => { onGhost(show ? { at, min } : null); return () => onGhost(null) }, [show, at, min])

  // Un solo aviso: primero lo que impide guardar, después lo que conviene saber.
  let bad = '', warn = '', fine = ''
  if (!f.day) bad = 'Elige un día.'
  else if (min <= 0) bad = 'Tiene que terminar después de empezar.'
  else if (!f.who.length) bad = 'Elige al menos a una persona.'
  else {
    const c = f.allDay ? [] : clashes(evs, f.who, at, min, ev?.id)
    if (c.length) warn = `${c[0].id === me.id ? 'Ya tienes' : `${shortNameOf(ds, c[0].id)} ya tiene`} «${c[0].e.title}»${c.length > 1 ? ` y hay ${c.length - 1} ${c.length === 2 ? 'choque' : 'choques'} más` : ''}.`
    else if (holiday(f.day)) warn = `Ese día es festivo: ${holiday(f.day)}.`
    else if (f.allDay ? f.last < toDay(new Date()) : at < Date.now()) warn = 'Ese momento ya ha pasado.'
    else if (!f.allDay) fine = f.who.length > 1 ? 'Todos tienen hueco.' : 'Hueco libre.'
  }
  const later = it?.series ? ds.calendar.filter((c) => c.series === it.series && c.start > it.start) : []

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!f.title.trim()) return title.current?.focus()
    if (bad) return
    const text = f.title.trim(), msg = ev ? 'Guardado' : task ? 'Tarea creada' : 'Añadido al calendario'
    if (task) {
      const projectId = f.link.startsWith('p:') ? f.link.slice(2) : inner.id
      const v = { title: text, projectId, assigneeId: f.who[0], due: f.day, time: f.allDay ? undefined : f.from, notes: f.notes.trim() || undefined, ...(f.allDay ? {} : { estimateMin: min }) }
      const id = tk && ev ? tk.id : nextTaskId(ds, projectId)
      const t: Task = { status: 'todo', priority: 'media', estimateMin: 30, checklist: [], ...v, id }
      actions.saveCalendar((o) => ({ ...(tk && ev ? { patches: { ...o.patches, [`task:${id}`]: { ...o.patches[`task:${id}`], ...v } } } : { extraTasks: [t, ...o.extraTasks] }), ...(ev && it ? dropEvents(o, [ev.id]) : {}) }), { text: msg, detail: `${text} · ${f.allDay ? long(f.day) : whenText({ day: f.day, last: f.day, at, min } as Ev)}` })
      onSaved(f.day, 'tarea')
    } else {
      const projectId = f.link.startsWith('p:') ? f.link.slice(2) : undefined
      const orgId = f.link.startsWith('o:') ? f.link.slice(2) : ds.projects.find((p) => p.id === projectId)?.orgId ?? undefined
      const kind: CalendarItem['kind'] = f.mode === 'reservado' ? (it?.kind === 'personal' ? 'personal' : 'foco') : orgId ? 'cliente' : 'interna'
      const make = (ms: number, id: string, extra: Partial<CalendarItem> = {}): CalendarItem => {
        const s = new Date(ms)
        return {
          id, title: text, start: s.toISOString(), end: new Date(f.allDay ? dayDate(plus(toDay(s), min / 1440)).getTime() : ms + min * MIN).toISOString(), weekday: weekdayOf(s, f.allDay), kind, attendeeIds: f.who, projectId, orgId,
          place: f.place.trim() || (f.call ? 'Videollamada' : ''), prep: f.notes.trim() || undefined, allDay: f.allDay || undefined, call: f.call, guests: f.guests.split(/[,;\s]+/).filter((x) => x.includes('@')),
          notify: f.allDay ? [] : f.notify, private: f.private || undefined, ownerId: it && ev ? it.ownerId : me.id, responses: ev ? it?.responses : f.who.includes(me.id) ? { [me.id]: 'si' } : {}, series: ev ? it?.series : undefined, ...extra,
        }
      }
      const rows = [make(at, ev && it ? ev.id : uid())]
      if (f.repeat !== '0') {
        rows[0].series = rows[0].id
        for (let i = 1, d = f.day; i < COUNT[f.repeat]; i++) {
          do d = plus(d, f.repeat === '5' ? 1 : Number(f.repeat)); while (f.repeat === '5' && [0, 6].includes(dayDate(d).getDay()))
          rows.push(make(atTime(d, f.allDay ? '00:00' : f.from), uid(), { series: rows[0].id, responses: {} }))
        }
      }
      if (f.next && ev) { const moved = gap(ev.day, f.day); for (const c of later) rows.push(make(atTime(plus(toDay(new Date(c.start)), moved), f.allDay ? '00:00' : f.from), c.id, { responses: c.responses })) }
      const row = rows[0]
      actions.saveCalendar((o) => ({ ...putEvents(o, rows), ...(ev && tk ? { patches: { ...o.patches, [`task:${tk.id}`]: { ...o.patches[`task:${tk.id}`], due: null, time: undefined } } } : {}) }), { text: msg, detail: `${text} · ${whenText({ day: f.day, last: f.allDay ? f.last : f.day, at: f.allDay ? null : at, min } as Ev)}${row.guests?.length ? '. Invitación simulada: no se envía nada' : ''}` })
      onSaved(f.day, kind === 'interna' || kind === 'cliente' ? kind : 'reservado')
    }
    onClose()
  }
  const pick = (id: string) => set({ who: task ? [id] : f.who.includes(id) ? f.who.filter((x) => x !== id) : [...f.who, id] })
  const free = () => { const t = firstFree(evs, f.who.length ? f.who : [me.id], f.allDay ? 30 : f.dur, ev?.id); if (t) start(t) }

  return (
    <Ventana label={ev ? 'Editar' : 'Crear'} at={sitio} dirty={() => dirty.current} onClose={onClose}>
      <form onSubmit={save} autoComplete="off">
        <div className="grid gap-3.5 p-4 pb-3">
          <div className="flex items-start gap-2">
            <input ref={title} aria-label="Título" maxLength={90} value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="Añade un título" className="h-11 min-w-0 flex-1 border-b-2 border-input bg-transparent font-heading text-xl font-medium outline-none placeholder:text-muted-foreground focus:border-primary" />
            <Button variant="ghost" size="icon-sm" aria-label="Cerrar" onClick={onClose}><X size={17} /></Button>
          </div>
          {(!ev || !it?.series) && (
            <div role="group" aria-label="Qué es" className="flex flex-wrap gap-1.5">
              {([['evento', 'Evento'], ['tarea', 'Tarea'], ['reservado', 'Tiempo reservado']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={f.mode === k} onClick={() => set({ mode: k, who: k === 'tarea' ? f.who.slice(0, 1) : f.who, ...(k === 'tarea' ? { last: f.day } : {}) })} className={chip(f.mode === k)}>{l}</button>)}
            </div>
          )}
          <Linea icon={<Clock size={17} />}>
            <div className="flex flex-wrap items-center gap-2">
              <input type="date" aria-label={f.allDay && !task ? 'Desde' : 'Día'} required value={f.day} onChange={(e) => set({ day: e.target.value, last: e.target.value && f.last > e.target.value && f.allDay ? f.last : e.target.value })} className={cn(time, 'min-w-0 flex-1 basis-36')} />
              {f.allDay
                ? !task && <><span className="text-sm text-muted-foreground">a</span><input type="date" aria-label="Hasta" required min={f.day} value={f.last} onChange={(e) => set({ last: e.target.value })} className={cn(time, 'min-w-0 flex-1 basis-36')} /></>
                : <span className="flex items-center gap-1.5"><input type="time" aria-label="Empieza" required step={300} value={f.from} onChange={(e) => { const v = e.target.value; if (!v) return set({ from: v }); const end = atTime(f.day, v) + f.dur * MIN; set({ from: v, to: toDay(new Date(end)) === f.day ? hhmm(end) : '23:59' }) }} className={cn(time, 'w-24 max-md:w-28')} /><span className="text-sm text-muted-foreground">a</span><input type="time" aria-label="Termina" required step={300} value={f.to} onChange={(e) => { const v = e.target.value, n = v ? (atTime(f.day, v) - at) / MIN : 0; set({ to: v, dur: n > 0 ? n : f.dur }) }} className={cn(time, 'w-24 max-md:w-28')} /></span>}
            </div>
            <label className="mt-2 flex w-fit items-center gap-2 text-sm"><input type="checkbox" checked={f.allDay} onChange={(e) => set({ allDay: e.target.checked, last: f.day, ...(e.target.checked ? {} : f.from === '00:00' ? { from: '09:00', to: '09:30', dur: 30 } : {}) })} className="size-4 accent-primary" />{task ? 'Sin hora' : 'Todo el día'}</label>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {quick().map((q) => <button key={q.label} type="button" aria-pressed={!f.allDay && q.at === at} onClick={() => start(q.at)} className={chip(!f.allDay && q.at === at)}>{q.label}</button>)}
              <button type="button" onClick={free} className={chip(false)}><CalendarSearch size={14} aria-hidden />Primer hueco</button>
            </div>
            <p role="status" className={cn('mt-2 min-h-5 text-[13px]', bad ? 'text-bad' : warn ? 'text-warn' : 'text-ok')}>{bad || warn || fine}</p>
          </Linea>
          <Linea icon={<Users size={17} />}>
            <div role="group" aria-label={task ? 'Quién la hace' : 'Personas'} className="flex flex-wrap gap-1.5 pt-1">
              {ds.people.filter((p) => !p.isAgent).map((p) => <button key={p.id} type="button" title={p.name} aria-pressed={f.who.includes(p.id)} onClick={() => pick(p.id)} className={chip(f.who.includes(p.id))}>{p.id === me.id ? 'Tú' : p.name.split(' ')[0]}</button>)}
            </div>
          </Linea>
          <Linea icon={<Briefcase size={17} />}>
            <span className="relative block">
              <select aria-label="Proyecto o cliente" value={task && !f.link.startsWith('p:') ? `p:${inner.id}` : f.link} onChange={(e) => set({ link: e.target.value })} className={cn(time, 'w-full appearance-none truncate pr-8')}>
                {!task && <option value="">Sin proyecto ni cliente</option>}
                <optgroup label="Proyectos">{ds.projects.map((p) => <option key={p.id} value={`p:${p.id}`}>{p.name}</option>)}</optgroup>
                {!task && <optgroup label="Clientes">{ds.orgs.map((o) => <option key={o.id} value={`o:${o.id}`}>{o.name}</option>)}</optgroup>}
              </select>
              <ChevronDown size={14} aria-hidden className="pointer-events-none absolute top-3 right-2.5 text-muted-foreground" />
            </span>
          </Linea>
          {f.mode === 'evento' && <Linea icon={<Video size={17} />}><label className="flex h-10 w-fit items-center gap-2 text-sm"><input type="checkbox" checked={f.call} onChange={(e) => set({ call: e.target.checked })} className="size-4 accent-primary" />Añadir videollamada</label></Linea>}
          {task ? (
            <Linea icon={<AlignLeft size={17} />}><Textarea aria-label="Descripción" rows={2} value={f.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Descripción" /></Linea>
          ) : (
            <>
              <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="ml-8 flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline">Más opciones<ChevronDown size={15} aria-hidden className={cn('transition-transform', more && 'rotate-180')} /></button>
              {more && (
                <div className="grid gap-3.5">
                  {!f.allDay && <Linea icon={<Bell size={17} />}><div role="group" aria-label="Avisos" className="flex flex-wrap gap-1.5 pt-1">{NOTICES.map((n) => <button key={n.min} type="button" aria-pressed={f.notify.includes(n.min)} onClick={() => set({ notify: f.notify.includes(n.min) ? f.notify.filter((x) => x !== n.min) : [...f.notify, n.min] })} className={chip(f.notify.includes(n.min))}>{n.label}</button>)}</div></Linea>}
                  {!(ev && it?.series) && <Linea icon={<Repeat size={17} />}><span className="relative block"><select aria-label="Repetir" value={f.repeat} onChange={(e) => set({ repeat: e.target.value })} className={cn(time, 'w-full appearance-none pr-8')}>{REPEAT.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><ChevronDown size={14} aria-hidden className="pointer-events-none absolute top-3 right-2.5 text-muted-foreground" /></span></Linea>}
                  {f.mode === 'evento' && <Linea icon={<Mail size={17} />}><Input aria-label="Invitar por correo" value={f.guests} onChange={(e) => set({ guests: e.target.value })} placeholder="Invitar por correo, separados por comas" /></Linea>}
                  <Linea icon={<MapPin size={17} />}><Input aria-label="Ubicación" value={f.place} onChange={(e) => set({ place: e.target.value })} placeholder="Ubicación" /></Linea>
                  <Linea icon={<AlignLeft size={17} />}><Textarea aria-label="Descripción" rows={2} value={f.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Descripción: lo que conviene saber antes" /></Linea>
                  <Linea icon={<Lock size={17} />}><label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={f.private} onChange={(e) => set({ private: e.target.checked })} className="size-4 accent-primary" />Privado: los demás solo ven «Ocupado»</label></Linea>
                </div>
              )}
            </>
          )}
          {ev && later.length > 0 && !task && <label className="ml-8 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.next} onChange={(e) => set({ next: e.target.checked })} className="size-4 accent-primary" />{capital('cambiar también los siguientes')}</label>}
        </div>
        <div className="sticky bottom-0 flex justify-end gap-2 border-t bg-card px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!!bad}>Guardar</Button></div>
      </form>
    </Ventana>
  )
}
