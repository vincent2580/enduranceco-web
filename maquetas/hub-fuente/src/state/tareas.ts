/** Tareas y acciones, sin React. Todo es una tarea; si tiene tipo (reunión, llamada, videollamada, visita, evento) lleva hora y sale en el calendario. */
import { NOW, toDay, wd } from '@/data/build'
import { LEADS } from '@/data/trafico'
import type { CalendarItem, Dataset, Day, SkinId, Task } from '@/data/types'
import { weekdayOf } from './agenda'
import type { Overlay } from './overlay'

export type Kind = 'tarea' | 'reunion' | 'llamada' | 'video' | 'visita' | 'evento' | 'reservado'
export const KINDS: Record<Kind, string> = { tarea: 'Tarea', reunion: 'Reunión', llamada: 'Llamada', video: 'Videollamada', visita: 'Visita', evento: 'Evento', reservado: 'Tiempo reservado' }
export type Answer = 'si' | 'quiza' | 'no'
export interface Item {
  id: string
  kind: Kind
  title: string
  day: Day | null
  /** Último día, si dura varios. */
  last?: Day
  /** "11:00". Sin hora: es para ese día. */
  time?: string
  min: number
  who: string[]
  /** Cliente o lead. */
  orgId?: string
  /** Oportunidad. */
  dealId?: string
  /** Si es una subtarea, de quién. Hereda cliente y oportunidad, y se mueve de día con ella. */
  parentId?: string
  place?: string
  note?: string
  done: boolean
  projectId?: string
  /** Avisos, en minutos antes. */
  notify?: number[]
  /** Correos de personas de fuera. */
  guests?: string[]
  /** Los demás solo ven «Ocupado». */
  private?: boolean
  ownerId?: string
  responses?: Record<string, Answer>
  /** Igual en todas las de una repetición. */
  series?: string
  /** De dónde sale: creada aquí, tarea de un proyecto o agenda del equipo. */
  from: 'propia' | 'proyecto' | 'agenda'
}
export interface Estado {
  own: Item[]
  /** Cambios sobre lo que viene de proyectos y agenda. */
  meta: Record<string, Partial<Item>>
  gone: string[]
  /** Mensaje de Slack → lo que se creó con él. */
  links: Record<string, string>
}

const item = (id: string, kind: Kind, title: string, off: number, time: string | undefined, min: number, who: string, rest: Partial<Item> = {}): Item => ({ id, kind, title, day: wd(off), time, min, who: who.split(' '), done: false, from: 'propia', ...rest })
const nada = { meta: {}, gone: [], links: {} }
const INICIO: Record<SkinId, Estado> = {
  endurance: { ...nada, own: [
    item('ac-tildea', 'reunion', 'Presentar la propuesta', 2, '11:00', 60, 'vincent alejandro', { orgId: 'tildea', dealId: 'd-tildea', place: 'Oficina del cliente' }),
    item('ac-tildea-1', 'tarea', 'Preparar la presentación', 1, undefined, 60, 'alejandro', { orgId: 'tildea', dealId: 'd-tildea', parentId: 'ac-tildea' }),
    item('ac-tildea-2', 'tarea', 'Revisar los precios', 0, undefined, 30, 'vincent', { orgId: 'tildea', dealId: 'd-tildea', parentId: 'ac-tildea', done: true }),
    item('ac-orilla', 'llamada', 'Llamar a Amparo Ruiz', 1, '10:00', 20, 'alejandro', { orgId: 'orilla', dealId: 'd-orilla' }),
    item('ac-valmira', 'visita', 'Ver una venta en la oficina', 3, '10:00', 120, 'alejandro elisa', { orgId: 'valmira', dealId: 'd-valmira-2', place: 'Oficina del centro' }),
    item('ac-valmira-1', 'tarea', 'Llevar los resultados por oficina', 2, undefined, 30, 'elisa', { orgId: 'valmira', dealId: 'd-valmira-2', parentId: 'ac-valmira' }),
    ...LEADS().filter((l) => l.product === 'curso' && l.consent && l.status !== 'clientes').slice(0, 1).map((l) => item('ac-lead', 'video', 'Enseñarle el curso', 1, '17:00', 30, 'alejandro', { orgId: l.id })),
  ] },
  generico: { ...nada, own: [
    item('ac-bahia', 'reunion', 'Presentar la oferta', 2, '11:00', 60, 'laura', { orgId: 'bahia', dealId: 'd-bahia' }),
    item('ac-bahia-1', 'tarea', 'Preparar la presentación', 1, undefined, 60, 'laura', { orgId: 'bahia', dealId: 'd-bahia', parentId: 'ac-bahia' }),
  ] },
}
export const estado = (o: Overlay, skin: SkinId): Estado => o.acciones ?? INICIO[skin]

const pad = (n: number) => String(n).padStart(2, '0')
const hm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
export const dateOf = (d: Day) => new Date(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8)))
export const addDay = (d: Day, k: number): Day => { const x = dateOf(d); x.setDate(x.getDate() + k); return toDay(x) }
export const startOf = (i: Item): Date | null => (i.day ? new Date(`${i.day}T${i.time ?? '00:00'}:00`) : null)
export const endOf = (i: Item): Date => (i.time ? new Date(startOf(i)!.getTime() + i.min * 60000) : dateOf(addDay(i.last ?? i.day!, 1)))

const kindOf = (c: CalendarItem): Kind => (c.kind === 'foco' ? 'reservado' : c.kind === 'personal' ? 'evento' : /visita/i.test(c.title) ? 'visita' : /videollamada/i.test(c.place) ? 'video' : /tel[eé]fono|llamada/i.test(c.place) ? 'llamada' : 'reunion')
const fromCal = (c: CalendarItem): Item => {
  const s = new Date(c.start)
  return { id: c.id, kind: kindOf(c), title: c.title, day: toDay(s), time: hm(s), min: Math.round((new Date(c.end).getTime() - s.getTime()) / 60000), who: c.attendeeIds, orgId: c.orgId, projectId: c.projectId, place: c.place === 'Videollamada' ? undefined : c.place, note: c.prep, done: false, from: 'agenda' }
}
/** La forma que usan Hoy, la Cabina y los avisos. */
const toCal = (i: Item): CalendarItem => {
  const s = startOf(i)!
  return { id: i.id, title: i.title, start: s.toISOString(), end: endOf(i).toISOString(), weekday: weekdayOf(s, !i.time), allDay: !i.time || undefined, kind: i.kind === 'reservado' ? 'foco' : i.orgId ? 'cliente' : 'interna', attendeeIds: i.who, orgId: i.orgId, projectId: i.projectId, place: i.place || (i.kind === 'video' ? 'Videollamada' : ''), prep: i.note, private: i.private, ownerId: i.ownerId }
}
const order = (a: Item, b: Item) => (a.day ?? '9').localeCompare(b.day ?? '9') || (a.time ?? '').localeCompare(b.time ?? '')

/** Una sola lista con lo creado, las tareas de los proyectos y la agenda; y el calendario que sale de ella. */
export function mezclar(base: Dataset, tasks: Task[], agenda: CalendarItem[], st: Estado): Pick<Dataset, 'items' | 'links' | 'calendar'> {
  const here = (id: string) => !st.gone.includes(id)
  const cal = agenda.filter((c) => here(c.id)).map((c) => { const i = { ...fromCal(c), ...st.meta[c.id] }; return { ...i, done: st.meta[c.id]?.done ?? endOf(i).getTime() < NOW.getTime() } })
  const items = [
    ...st.own.filter((i) => here(i.id)), ...cal,
    ...tasks.map((t): Item => ({ id: t.id, kind: 'tarea', title: t.title, day: t.due, time: t.time, min: t.estimateMin, who: [t.assigneeId], note: t.notes, orgId: base.projects.find((p) => p.id === t.projectId)?.orgId ?? undefined, projectId: t.projectId, done: t.status === 'done', from: 'proyecto', ...st.meta[t.id] })),
  ].sort(order)
  const raw = new Map(agenda.map((c) => [c.id, c]))
  return { items, links: st.links, calendar: items.filter((i) => i.kind !== 'tarea' && i.day).map((i) => (raw.has(i.id) && !st.meta[i.id] ? raw.get(i.id)! : toCal(i))) }
}
/** Aplica cambios a varias a la vez. Lo que ya guarda la tarea de un proyecto se escribe en ella: así su tablero lo ve. */
export function cambiar(o: Overlay, st: Estado, items: Item[], changes: Record<string, Partial<Item>>): Partial<Overlay> {
  const patches = { ...o.patches }, meta = { ...st.meta }
  for (const [id, p] of Object.entries(changes)) {
    const i = items.find((x) => x.id === id)
    if (!i || i.from === 'propia') continue
    if (i.from === 'agenda') { meta[id] = { ...meta[id], ...p }; continue }
    const { title, day, time, min, note, done: _, who, ...rest } = { ...i, ...p }
    patches[`task:${id}`] = { ...patches[`task:${id}`], title, due: day, time, estimateMin: min, notes: note, ...(who[0] ? { assigneeId: who[0] } : {}) }
    meta[id] = { ...rest, ...(who.length > 1 ? { who } : {}) }
  }
  return { patches, acciones: { ...st, meta, own: st.own.map((i) => (changes[i.id] ? { ...i, ...changes[i.id] } : i)) } }
}
