/** Tareas y acciones. Todo es una tarea; si tiene tipo (reunión, llamada, videollamada, visita, evento) lleva hora y sale en el calendario.
 *  Junta en una sola lista las tareas de los proyectos, la agenda del equipo y lo que se crea aquí. En memoria, como el resto de la demo. */
import { useMemo, useSyncExternalStore } from 'react'
import { toast } from '@/components/toast'
import { TODAY, toDay, wd } from '@/data/build'
import { extra } from '@/data/ficha'
import type { CalendarItem, Dataset, Day, Deal, SkinId } from '@/data/types'
import { LEADS } from '@/data/trafico'
import { capital, daysFromToday, fmtDate, fmtDay, plural } from '@/lib/format'
import { isPast } from '@/lib/selectors'
import { useHub } from './hub'
import { useTrafico } from './trafico'

export type Kind = 'tarea' | 'reunion' | 'llamada' | 'video' | 'visita' | 'evento'
export const KINDS: Record<Kind, string> = { tarea: 'Tarea', reunion: 'Reunión', llamada: 'Llamada', video: 'Videollamada', visita: 'Visita', evento: 'Evento' }
export interface Item {
  id: string
  kind: Kind
  title: string
  day: Day | null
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
  /** De dónde sale: creada aquí, tarea de un proyecto o agenda del equipo. */
  from: 'propia' | 'proyecto' | 'agenda'
}
interface State {
  own: Item[]
  /** Cambios sobre lo que viene de proyectos y agenda. */
  meta: Record<string, Partial<Item>>
  gone: string[]
  /** Mensaje de Slack → lo que se creó con él. */
  links: Record<string, string>
}

const item = (id: string, kind: Kind, title: string, off: number, time: string | undefined, min: number, who: string, rest: Partial<Item> = {}): Item => ({ id, kind, title, day: wd(off), time, min, who: who.split(' '), done: false, from: 'propia', ...rest })
const start = (skin: SkinId): State => ({
  meta: {}, gone: [], links: {},
  own: skin === 'endurance' ? [
    item('ac-tildea', 'reunion', 'Presentar la propuesta', 2, '11:00', 60, 'vincent alejandro', { orgId: 'tildea', dealId: 'd-tildea', place: 'Oficina del cliente' }),
    item('ac-tildea-1', 'tarea', 'Preparar la presentación', 1, undefined, 60, 'alejandro', { orgId: 'tildea', dealId: 'd-tildea', parentId: 'ac-tildea' }),
    item('ac-tildea-2', 'tarea', 'Revisar los precios', 0, undefined, 30, 'vincent', { orgId: 'tildea', dealId: 'd-tildea', parentId: 'ac-tildea', done: true }),
    item('ac-orilla', 'llamada', 'Llamar a Amparo Ruiz', 1, '10:00', 20, 'alejandro', { orgId: 'orilla', dealId: 'd-orilla' }),
    item('ac-valmira', 'visita', 'Ver una venta en la oficina', 3, '10:00', 120, 'alejandro elisa', { orgId: 'valmira', dealId: 'd-valmira-2', place: 'Oficina del centro' }),
    item('ac-valmira-1', 'tarea', 'Llevar los resultados por oficina', 2, undefined, 30, 'elisa', { orgId: 'valmira', dealId: 'd-valmira-2', parentId: 'ac-valmira' }),
    ...LEADS().filter((l) => l.product && l.consent).slice(0, 1).map((l) => item('ac-lead', 'video', 'Enseñarle el curso', 1, '17:00', 30, 'alejandro', { orgId: l.id })),
  ] : [
    item('ac-bahia', 'reunion', 'Presentar la oferta', 2, '11:00', 60, 'laura', { orgId: 'bahia', dealId: 'd-bahia' }),
    item('ac-bahia-1', 'tarea', 'Preparar la presentación', 1, undefined, 60, 'laura', { orgId: 'bahia', dealId: 'd-bahia', parentId: 'ac-bahia' }),
  ],
})
const fresh = (): Record<SkinId, State> => ({ endurance: start('endurance'), generico: start('generico') })
let all = fresh()
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => (listeners.add(l), () => { listeners.delete(l) })
/** «Restablecer» en Ajustes. */
export function resetAcciones() {
  all = fresh()
  tell()
}
let n = 0
export const newId = () => `ac-${Date.now().toString(36)}-${++n}`

// --- Fechas ------------------------------------------------------------------------------------------------------------
const dateOf = (d: Day) => new Date(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8)))
export const addDay = (d: Day, k: number): Day => { const x = dateOf(d); x.setDate(x.getDate() + k); return toDay(x) }
const gap = (a: Day, b: Day) => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 86400000)
export const startOf = (i: Item): Date | null => (i.day ? new Date(`${i.day}T${i.time ?? '00:00'}:00`) : null)
export const endTime = (i: Item): string => { const d = startOf(i)!; d.setMinutes(d.getMinutes() + i.min); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
/** Ya ha llegado su momento (con hora) o su día (sin hora). */
export const isDueNow = (i: Item) => !!i.day && !i.done && startOf(i)!.getTime() <= Date.now()
export const isLate = (i: Item) => !i.done && !!i.day && (i.time ? startOf(i)!.getTime() + i.min * 60000 < Date.now() : daysFromToday(i.day) < 0)
export const whenText = (i: Item): string => (!i.day ? 'Sin fecha' : capital(Math.abs(daysFromToday(i.day)) < 2 ? fmtDay(i.day) : `${new Intl.DateTimeFormat('es-ES', { weekday: 'short' }).format(dateOf(i.day))}, ${fmtDate(i.day)}`) + (i.time ? `, ${i.time}` : ''))
/** Día de trabajo anterior, para lo que hay que tener listo antes. */
const before = (i: Item): Day | null => {
  if (i.kind === 'tarea' || !i.day) return i.day
  const today = toDay(new Date())
  let d = addDay(i.day, -1)
  while (dateOf(d).getDay() % 6 === 0) d = addDay(d, -1)
  return d < today ? today : d
}
const order = (a: Item, b: Item) => (a.day ?? '9').localeCompare(b.day ?? '9') || (a.time ?? '').localeCompare(b.time ?? '')
const PLACE_KIND = (c: CalendarItem): Kind => (c.kind === 'personal' ? 'evento' : /visita/i.test(c.title) ? 'visita' : /videollamada/i.test(c.place) ? 'video' : /tel[eé]fono|llamada/i.test(c.place) ? 'llamada' : 'reunion')
const hm = (iso: string) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

export const dealsOf = (ds: Dataset, orgId?: string): Deal[] => {
  const o = ds.orgs.find((x) => x.id === orgId)
  return o && !extra(o).lead ? [...ds.deals.filter((d) => d.orgId === o.id), ...(extra(o).fichaDeals ?? [])] : []
}
export const openDeal = (ds: Dataset, orgId?: string) => dealsOf(ds, orgId).find((d) => d.stage !== 'ganado' && d.stage !== 'perdido')

export function useAcciones() {
  const { skinId, ds, actions } = useHub()
  const { leads } = useTrafico()
  const s = useSyncExternalStore(subscribe, () => all[skinId])
  const items = useMemo<Item[]>(() => {
    const base: Item[] = [
      ...ds.tasks.map((t): Item => ({ id: t.id, kind: 'tarea', title: t.title, day: t.due, min: t.estimateMin, who: [t.assigneeId], orgId: ds.projects.find((p) => p.id === t.projectId)?.orgId ?? undefined, projectId: t.projectId, done: t.status === 'done', from: 'proyecto' })),
      ...ds.calendar.filter((c) => c.kind !== 'foco').map((c): Item => ({ id: c.id, kind: PLACE_KIND(c), title: c.title, day: toDay(new Date(c.start)), time: hm(c.start), min: Math.round((new Date(c.end).getTime() - new Date(c.start).getTime()) / 60000), who: c.attendeeIds, orgId: c.orgId, projectId: c.projectId, place: c.place, note: c.prep, done: isPast(c.end), from: 'agenda' })),
    ]
    return [...s.own, ...base.map((i) => ({ ...i, ...s.meta[i.id] }))].filter((i) => !s.gone.includes(i.id)).sort(order)
  }, [s, ds.tasks, ds.calendar, ds.projects])

  const put = (next: Partial<State>, msg?: { text: string; detail?: string }) => {
    const old = all[skinId]
    const now = { ...old, ...next }
    all = { ...all, [skinId]: now }
    tell()
    if (msg) toast(msg.text, { detail: msg.detail, undo: () => { if (all[skinId] !== now) return toast('No se puede deshacer', { detail: 'Ya hay cambios posteriores.' }); all = { ...all, [skinId]: old }; tell(); toast('Cambio deshecho') } })
  }
  /** Aplica cambios a varias a la vez, estén donde estén. */
  const patched = (st: State, changes: Record<string, Partial<Item>>): State => ({
    ...st,
    own: st.own.map((i) => (changes[i.id] ? { ...i, ...changes[i.id] } : i)),
    meta: { ...st.meta, ...Object.fromEntries(Object.entries(changes).filter(([id]) => !st.own.some((i) => i.id === id)).map(([id, p]) => [id, { ...st.meta[id], ...p }])) },
  })
  const find = (id?: string | null) => (id ? items.find((i) => i.id === id) : undefined)
  const subs = (id: string) => items.filter((i) => i.parentId === id)
  /** Las subtareas pendientes van con ella: mismos días de más o de menos, y el cliente nuevo si lo compartían. */
  const follow = (old: Item, next: Item) => {
    const d = old.day && next.day ? gap(old.day, next.day) : 0
    const org = old.orgId !== next.orgId || old.dealId !== next.dealId
    const rows = subs(old.id).filter((x) => !x.done)
    const out: Record<string, Partial<Item>> = {}
    for (const x of rows) out[x.id] = { ...(d && x.day ? { day: addDay(x.day, d) } : {}), ...(org && x.orgId === old.orgId ? { orgId: next.orgId, dealId: next.dealId } : {}) }
    return { out, moved: d ? rows.filter((x) => x.day).length : 0 }
  }
  const also = (k: number) => (k ? ` También ${plural(k, 'subtarea')}.` : '')
  const newSub = (p: Item, title: string, meId: string): Item => ({ id: newId(), kind: 'tarea', title, day: before(p) ?? toDay(TODAY), min: 30, who: [meId], orgId: p.orgId, dealId: p.dealId, parentId: p.id, done: false, from: 'propia' })

  return {
    items, find, subs, links: s.links,
    parentOf: (i: Item) => find(i.parentId),
    progress: (id: string) => { const l = subs(id); return { total: l.length, done: l.filter((x) => x.done).length } },
    /** Lo próximo con hora de un cliente, un lead o una oportunidad. */
    next: (orgId: string, dealId?: string) => items.find((i) => i.orgId === orgId && i.kind !== 'tarea' && !i.done && !isLate(i) && (!dealId || !i.dealId || i.dealId === dealId)),
    nameOf: (orgId?: string) => ds.orgs.find((o) => o.id === orgId)?.name ?? leads.find((l) => l.id === orgId)?.name,
    dealName: (i: Item) => (i.dealId ? dealsOf(ds, i.orgId).find((d) => d.id === i.dealId)?.title : undefined),
    isLead: (orgId?: string) => leads.some((l) => l.id === orgId),
    save(next: Item, extraSubs: string[], meId: string, messageId?: string) {
      const old = find(next.id)
      const st = all[skinId]
      const f = old ? follow(old, next) : { out: {}, moved: 0 }
      const { done: _, from: __, ...fields } = next
      const made = extraSubs.map((t) => newSub(next, t, meId))
      const base = old ? patched(st, { ...f.out, [next.id]: fields }) : { ...st, own: [next, ...st.own] }
      put({ ...base, own: [...made, ...base.own], links: messageId ? { ...base.links, [messageId]: next.id } : base.links }, { text: old ? 'Guardado' : `${KINDS[next.kind]}: creada`.replace('Evento: creada', 'Evento: creado'), detail: `${next.title}. ${whenText(next)}.${made.length ? ` Con ${plural(made.length, 'subtarea')}.` : ''}${also(f.moved)}` })
    },
    addSub: (p: Item, title: string, meId: string) => put({ own: [...all[skinId].own, newSub(p, title, meId)] }),
    move(i: Item, day: Day, time?: string) {
      const next = { ...i, day, time }
      const f = follow(i, next)
      put(patched(all[skinId], { ...f.out, [i.id]: { day, time } }), { text: 'Cambio de fecha', detail: `${i.title}. ${whenText(next)}.${also(f.moved)}` })
    },
    toggle(i: Item) {
      if (i.from === 'proyecto') return actions.setTaskStatus(i.id, i.done ? 'todo' : 'done')
      put(patched(all[skinId], { [i.id]: { done: !i.done } }), { text: i.done ? 'Vuelve a estar pendiente' : 'Hecha', detail: i.title })
    },
    remove: (i: Item) => put({ gone: [...all[skinId].gone, i.id] }, { text: 'Borrada', detail: i.title }),
  }
}
export type Acciones = ReturnType<typeof useAcciones>

/** Lo que tiene hora ese día, con la forma que usan la agenda y la línea del día de Hoy. */
export const agendaDe = (items: Item[], day: Day, personId: string): CalendarItem[] =>
  items.filter((i) => i.day === day && i.time && i.kind !== 'tarea' && i.who.includes(personId)).map((i) => {
    const s = startOf(i)!
    return { id: i.id, weekday: s.getDay() - 1, start: s.toISOString(), end: new Date(s.getTime() + i.min * 60000).toISOString(), title: i.title, kind: i.orgId ? 'cliente' : 'interna', attendeeIds: i.who, orgId: i.orgId, projectId: i.projectId, place: i.place || KINDS[i.kind], prep: i.note }
  })
