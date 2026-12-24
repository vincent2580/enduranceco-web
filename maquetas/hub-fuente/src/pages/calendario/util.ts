/** Todo lo que sale en el calendario, venga de donde venga, con la misma forma. */
import { toDay } from '@/data/build'
import { extra, taskWhen } from '@/data/ficha'
import type { CalendarItem, Day, Person, Task } from '@/data/types'
import type { Piece } from '@/data/trafico'
import { personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'

export type CalId = 'interna' | 'cliente' | 'reservado' | 'tarea' | 'ficha' | 'hito' | 'publicacion' | 'festivo'
export interface Ev {
  id: string
  cal: CalId
  title: string
  /** Primer y último día. */
  day: Day
  last: Day
  /** Hora de inicio en milisegundos, o null si es de todo el día. */
  at: number | null
  min: number
  who: string[]
  /** Se puede cambiar, mover y borrar. */
  mine: boolean
  item?: CalendarItem
  task?: Task
  piece?: Piece
  /** Pantalla de la que viene. */
  go?: string
  from?: string
  done?: boolean
}
export const MIN = 60_000
const pad = (n: number) => String(n).padStart(2, '0')
export const hhmm = (ms: number) => `${pad(new Date(ms).getHours())}:${pad(new Date(ms).getMinutes())}`
export const dayDate = (d: Day, h = 0, m = 0) => new Date(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8)), h, m)
export const plus = (d: Day, n: number): Day => { const x = dayDate(d); x.setDate(x.getDate() + n); return toDay(x) }
export const gap = (a: Day, b: Day) => Math.round((dayDate(b).getTime() - dayDate(a).getTime()) / 86_400_000)
export const mondayOf = (d: Day): Day => plus(d, -((dayDate(d).getDay() + 6) % 7))
export const atTime = (d: Day, t: string) => dayDate(d, Number(t.slice(0, 2)), Number(t.slice(3))).getTime()
export const long = (d: Day, o: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => dayDate(d).toLocaleDateString('es-ES', o)

/** Festivos nacionales. Los de Semana Santa cambian cada año. */
const FEST: Record<string, string> = { '01-01': 'Año Nuevo', '01-06': 'Reyes', '05-01': 'Día del Trabajo', '08-15': 'Asunción', '10-12': 'Fiesta Nacional', '11-01': 'Todos los Santos', '12-06': 'Constitución', '12-08': 'Inmaculada', '12-25': 'Navidad', '2027-03-26': 'Viernes Santo' }
export const holiday = (d: Day): string | undefined => FEST[d.slice(5)] ?? FEST[d]

/** Nombre y color de cada calendario. Los mismos colores que la agenda de la Cabina. */
export const CALS: { id: CalId; label: string; one: string; look: string; dot: string }[] = [
  { id: 'cliente', label: 'Clientes', one: 'Con cliente', look: 'border-l-info bg-info-soft text-info', dot: 'bg-info' },
  { id: 'interna', label: 'Equipo', one: 'Del equipo', look: 'border-l-muted-foreground bg-muted text-foreground', dot: 'bg-muted-foreground' },
  { id: 'reservado', label: 'Tiempo reservado', one: 'Tiempo reservado', look: 'border-l-primary bg-primary-soft text-primary', dot: 'bg-primary' },
  { id: 'tarea', label: 'Tareas', one: 'Tarea', look: 'border-l-foreground bg-card text-foreground ring-1 ring-inset ring-border', dot: 'bg-foreground' },
  { id: 'ficha', label: 'Llamadas y avisos', one: 'De una ficha', look: 'border-l-bad bg-bad-soft text-foreground', dot: 'bg-bad' },
  { id: 'hito', label: 'Hitos de proyecto', one: 'Hito', look: 'border-l-warn bg-warn-soft text-warn', dot: 'bg-warn' },
  { id: 'publicacion', label: 'Publicaciones', one: 'Publicación', look: 'border-l-ok bg-ok-soft text-ok', dot: 'bg-ok' },
  { id: 'festivo', label: 'Festivos nacionales', one: 'Festivo', look: '', dot: 'bg-signal' },
]
export const calOf = (id: CalId) => CALS.find((c) => c.id === id)!

export const itemEv = (c: CalendarItem, me: Person, all: boolean): Ev => {
  const start = new Date(c.start), end = new Date(c.end)
  const mineToo = c.attendeeIds.includes(me.id) || c.ownerId === me.id
  return {
    id: c.id, cal: c.kind === 'interna' || c.kind === 'cliente' ? c.kind : 'reservado', title: c.title, day: toDay(start), last: toDay(new Date(Math.max(start.getTime(), end.getTime() - 1))),
    at: c.allDay ? null : start.getTime(), min: Math.round((end.getTime() - start.getTime()) / MIN), who: c.attendeeIds, mine: mineToo || (all && !c.private), item: c,
  }
}

export function useEvents(): Ev[] {
  const { ds, me, isDirector, modules } = useHub()
  const { pieces, leads } = useTrafico()
  const out: Ev[] = ds.calendar.map((c) => itemEv(c, me, isDirector))
  for (const t of ds.tasks) if (t.due) out.push({ id: t.id, cal: 'tarea', title: t.title, day: t.due, last: t.due, at: t.time ? atTime(t.due, t.time) : null, min: t.estimateMin, who: [t.assigneeId], mine: isDirector || t.assigneeId === me.id, task: t, done: t.status === 'done' })
  for (const p of ds.projects) out.push({ id: `hito-${p.id}`, cal: 'hito', title: p.nextMilestone.title, day: p.nextMilestone.date, last: p.nextMilestone.date, at: null, min: 0, who: p.memberIds ?? [], mine: false, go: `/proyectos/${p.id}`, from: p.name })
  const ficha = (owner: { id: string; name: string; tasks: ReturnType<typeof extra>['fichaTasks'] }, base: string) => {
    for (const t of owner.tasks ?? []) if (t.day) { const w = taskWhen(t)!; out.push({ id: `ficha-${t.id}`, cal: 'ficha', title: t.text, day: t.day, last: t.day, at: w.getTime(), min: 30, who: [t.byId], mine: false, go: `${base}/${owner.id}`, from: owner.name, done: t.done }) }
  }
  if (modules.clientes) for (const o of ds.orgs) ficha({ id: o.id, name: o.name, tasks: extra(o).fichaTasks }, '/clientes')
  if (modules.leads) for (const l of leads) ficha({ id: l.id, name: l.name, tasks: l.ficha?.fichaTasks as ReturnType<typeof extra>['fichaTasks'] }, '/leads')
  if (modules.trafico) for (const p of pieces) if (p.date && (p.status === 'programada' || p.status === 'publicada' || p.status === 'revision')) out.push({ id: p.id, cal: 'publicacion', title: p.title, day: p.date, last: p.date, at: atTime(p.date, p.time), min: 30, who: [ds.directorIds[p.owner] ?? ds.directorIds[0]], mine: false, piece: p, go: `/trafico?vista=contenido&pieza=${p.id}`, from: 'Tráfico' })
  return out.sort((a, b) => (a.at ?? 0) - (b.at ?? 0) || a.title.localeCompare(b.title))
}
/** Eventos de un día: primero los de todo el día. */
export const onDay = (evs: Ev[], d: Day) => evs.filter((e) => e.day <= d && d <= e.last)

/** Reparte en columnas lo que coincide a la misma hora. */
export function lanes(evs: Ev[]): { e: Ev; col: number; of: number }[] {
  const out: { e: Ev; col: number; of: number }[] = []
  let group: typeof out = [], ends: number[] = [], until = 0
  const close = () => { group.forEach((g) => { g.of = ends.length }); group = []; ends = [] }
  for (const e of evs) {
    const end = e.at! + Math.max(25, e.min) * MIN
    if (group.length && e.at! >= until) { close(); until = 0 }
    let col = ends.findIndex((x) => x <= e.at!)
    if (col < 0) col = ends.length
    ends[col] = end
    until = Math.max(until, end)
    const row = { e, col, of: 1 }
    group.push(row); out.push(row)
  }
  close()
  return out
}

/** Botones rápidos: dejan el momento puesto con un clic. */
export function quick(now = Date.now()): { label: string; at: number }[] {
  const d = toDay(new Date(now)), half = 30 * MIN, hour = Math.ceil((now + 60 * MIN) / half) * half
  const monday = plus(mondayOf(d), 7)
  const rows = [{ label: 'En 1 hora', at: hour }]
  if (atTime(d, '16:00') > now + half) rows.push({ label: 'Esta tarde', at: atTime(d, '16:00') })
  rows.push({ label: 'Mañana', at: atTime(plus(d, 1), '09:00') })
  if (gap(d, monday) > 1) rows.push({ label: 'El lunes', at: atTime(monday, '09:00') })
  rows.push({ label: 'En una semana', at: atTime(plus(d, 7), '09:00') })
  return rows
}
/** Con quién y con qué choca. `not` es el propio evento. */
export const clashes = (evs: Ev[], who: string[], at: number, min: number, not?: string) =>
  who.flatMap((id) => evs.filter((e) => e.id !== not && e.at !== null && !e.done && (e.item || e.task) && e.item?.responses?.[id] !== 'no' && e.who.includes(id) && e.at < at + min * MIN && e.at + e.min * MIN > at).slice(0, 1).map((e) => ({ id, e })))
/** El primer rato, de lunes a viernes de 9 a 18, en que todos están libres. */
export function firstFree(evs: Ev[], who: string[], min: number, not?: string): number | null {
  const start = Math.ceil(Date.now() / (30 * MIN)) * 30 * MIN
  for (let i = 0; i < 30; i++) {
    const d = plus(toDay(new Date(start)), i), wd = dayDate(d).getDay()
    if (wd === 0 || wd === 6 || holiday(d)) continue
    for (let t = atTime(d, '09:00'); t + min * MIN <= atTime(d, '18:00'); t += 30 * MIN) if (t >= start && !clashes(evs, who, t, min, not).length) return t
  }
  return null
}
export const NOTICES = [{ min: 0, label: 'Al empezar' }, { min: 10, label: '10 min antes' }, { min: 60, label: '1 hora antes' }, { min: 1440, label: '1 día antes' }]
export const whenText = (e: Ev) => {
  const d = long(e.day)
  if (e.at === null) return e.day === e.last ? `${d}, todo el día` : `${d} al ${long(e.last)}`
  return `${d}, ${hhmm(e.at)} a ${hhmm(e.at + e.min * MIN)}`
}
export const shortNameOf = (ds: Parameters<typeof personOf>[0], id: string) => personOf(ds, id)?.name.split(' ')[0] ?? id
