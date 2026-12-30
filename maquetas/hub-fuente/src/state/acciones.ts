/** Lo que se puede hacer con las tareas y las acciones, desde cualquier pantalla. */
import { TODAY, toDay } from '@/data/build'
import { extra } from '@/data/ficha'
import type { Dataset, Day, Deal } from '@/data/types'
import { capital, daysFromToday, fmtDate, fmtDay, plural } from '@/lib/format'
import { useHub } from './hub'
import type { Overlay } from './overlay'
import { addDay, type Answer, cambiar, dateOf, endOf, estado, type Item, KINDS, startOf } from './tareas'
import { useTrafico } from './trafico'

export { addDay, type Item, type Kind, KINDS, startOf } from './tareas'

let n = 0
export const newId = () => `ac-${Date.now().toString(36)}-${++n}`
const gap = (a: Day, b: Day) => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 86400000)
export const endTime = (i: Item): string => { const d = endOf(i); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
/** Ya ha llegado su momento (con hora) o su día (sin hora). */
export const isDueNow = (i: Item) => !!i.day && !i.done && startOf(i)!.getTime() <= Date.now()
export const isLate = (i: Item) => !i.done && !!i.day && endOf(i).getTime() < Date.now()
const dia = (d: Day) => (Math.abs(daysFromToday(d)) < 2 ? fmtDay(d) : `${new Intl.DateTimeFormat('es-ES', { weekday: 'short' }).format(dateOf(d))}, ${fmtDate(d)}`)
export const whenText = (i: Item): string => (i.day ? capital(dia(i.day)) + (i.last && i.last > i.day ? ` a ${dia(i.last)}` : '') + (i.time ? `, ${i.time}` : '') : 'Sin fecha')
/** Día de trabajo anterior, para lo que hay que tener listo antes. */
const before = (i: Item): Day | null => {
  if (i.kind === 'tarea' || !i.day) return i.day
  const today = toDay(new Date())
  let d = addDay(i.day, -1)
  while (dateOf(d).getDay() % 6 === 0) d = addDay(d, -1)
  return d < today ? today : d
}
export const dealsOf = (ds: Dataset, orgId?: string): Deal[] => {
  const o = ds.orgs.find((x) => x.id === orgId)
  return o && !extra(o).lead ? [...ds.deals.filter((d) => d.orgId === o.id), ...(extra(o).fichaDeals ?? [])] : []
}
export const openDeal = (ds: Dataset, orgId?: string) => dealsOf(ds, orgId).find((d) => d.stage !== 'ganado' && d.stage !== 'perdido')
/** Cada cuántos días y cuántas veces. 5 = de lunes a viernes. */
const VECES: Record<string, number> = { 1: 10, 5: 10, 7: 8, 14: 6 }

export function useAcciones() {
  const { ds, skinId, actions } = useHub()
  const { leads } = useTrafico()
  const items = ds.items ?? [], links = ds.links ?? {}
  const put = (change: (o: Overlay) => Partial<Overlay>, text?: string, detail?: string) => actions.saveCalendar(change, text ? { text, detail } : undefined)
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
  /** Las siguientes de una repetición. */
  const later = (i: Item) => (i.series && i.day ? items.filter((x) => x.series === i.series && x.day && x.day > i.day!) : [])

  return {
    items, links, find, subs, later,
    parentOf: (i: Item) => find(i.parentId),
    progress: (id: string) => { const l = subs(id); return { total: l.length, done: l.filter((x) => x.done).length } },
    /** Lo próximo con hora de un cliente, un lead o una oportunidad. */
    next: (orgId: string, dealId?: string) => items.find((i) => i.orgId === orgId && i.kind !== 'tarea' && !i.done && !isLate(i) && (!dealId || !i.dealId || i.dealId === dealId)),
    nameOf: (orgId?: string) => ds.orgs.find((o) => o.id === orgId)?.name ?? leads.find((l) => l.id === orgId)?.name,
    dealName: (i: Item) => (i.dealId ? dealsOf(ds, i.orgId).find((d) => d.id === i.dealId)?.title : undefined),
    isLead: (orgId?: string) => leads.some((l) => l.id === orgId),
    save(next: Item, { extraSubs = [], meId, messageId, repeat = '0', all = false }: { extraSubs?: string[]; meId: string; messageId?: string; repeat?: string; all?: boolean }) {
      const old = find(next.id)
      const made = extraSubs.map((t) => newSub(next, t, meId))
      const f = old ? follow(old, next) : { out: {} as Record<string, Partial<Item>>, moved: 0 }
      const { done: _, from: __, id: ___, ...fields } = next
      if (old && all && old.day && next.day) for (const x of later(old)) f.out[x.id] = { ...fields, day: addDay(x.day!, gap(old.day, next.day)), responses: x.responses }
      const rows = [old ? undefined : next]
      if (repeat !== '0' && next.day) {
        rows[0] = old ? undefined : { ...next, series: next.id }
        for (let k = 1, d = next.day; k < VECES[repeat]; k++) {
          do d = addDay(d, repeat === '5' ? 1 : Number(repeat)); while (repeat === '5' && dateOf(d).getDay() % 6 === 0)
          rows.push({ ...next, id: newId(), day: d, from: 'propia', done: false, series: next.id, responses: {} })
        }
      }
      put((o) => {
        const st = estado(o, skinId)
        const base = old ? cambiar(o, st, items, { ...f.out, [next.id]: { ...fields, ...(repeat !== '0' ? { series: next.id } : {}) } }) : {}
        const cur = base.acciones ?? st
        return { ...base, acciones: { ...cur, own: [...made, ...rows.filter((r): r is Item => !!r), ...cur.own], links: messageId ? { ...cur.links, [messageId]: next.id } : cur.links } }
      }, old ? 'Guardado' : `${KINDS[next.kind]}: ${next.kind === 'evento' || next.kind === 'reservado' ? 'creado' : 'creada'}`, `${next.title}. ${whenText(next)}.${made.length ? ` Con ${plural(made.length, 'subtarea')}.` : ''}${also(f.moved)}${next.guests?.length ? ' Invitación simulada: no se envía nada.' : ''}`)
    },
    addSub: (p: Item, title: string, meId: string) => put((o) => { const st = estado(o, skinId); return { acciones: { ...st, own: [...st.own, newSub(p, title, meId)] } } }),
    move(i: Item, to: { day: Day; time?: string; min?: number }) {
      const next = { ...i, ...to, min: to.min ?? i.min, last: i.last && i.day && !to.time ? addDay(to.day, gap(i.day, i.last)) : undefined }
      const f = follow(i, next)
      put((o) => cambiar(o, estado(o, skinId), items, { ...f.out, [i.id]: { day: next.day, time: next.time, min: next.min, last: next.last } }), i.day === next.day && i.time === next.time ? 'Duración cambiada' : 'Cambio de fecha', `${i.title}. ${whenText(next)}.${also(f.moved)}`)
    },
    /** Otro día (y hora, si se elige), y al final de la lista de hoy. */
    posponer(i: Item, day: Day, time = i.time) {
      const next = { ...i, day, time, last: i.last && i.day ? addDay(day, gap(i.day, i.last)) : undefined }
      const f = follow(i, next)
      put((o) => ({ ...cambiar(o, estado(o, skinId), items, { ...f.out, [i.id]: { day, time, last: next.last } }), luego: { ...o.luego, [i.id]: { at: `${day}T${time ?? '09:00'}`, seq: ++n } } }), 'Tarea pospuesta', `${i.title}. ${whenText(next)}. Pasa al final de tu lista.${also(f.moved)}`)
    },
    toggle(i: Item) {
      if (i.from === 'proyecto') return actions.setTaskStatus(i.id, i.done ? 'todo' : 'done')
      put((o) => cambiar(o, estado(o, skinId), items, { [i.id]: { done: !i.done } }), i.done ? 'Vuelve a estar pendiente' : 'Hecha', i.title)
    },
    respond: (i: Item, meId: string, r: Answer) => put((o) => cambiar(o, estado(o, skinId), items, { [i.id]: { responses: { ...i.responses, [meId]: r } } })),
    /** Una tarea de un proyecto no se borra aquí: se queda sin fecha. */
    remove(i: Item, next = false) {
      if (i.from === 'proyecto') return put((o) => cambiar(o, estado(o, skinId), items, { [i.id]: { day: null, time: undefined } }), 'Tarea sin fecha', `${i.title}. Sigue en su proyecto.`)
      const ids = [i.id, ...(next ? later(i).map((x) => x.id) : [])]
      put((o) => { const st = estado(o, skinId); return { blocks: o.blocks.filter((b) => !ids.includes(`foco-${b}`)), acciones: { ...st, gone: [...st.gone, ...ids.filter((id) => !id.startsWith('foco-'))] } } }, ids.length > 1 ? 'Borradas' : 'Borrada', i.title)
    },
  }
}
export type Acciones = ReturnType<typeof useAcciones>
