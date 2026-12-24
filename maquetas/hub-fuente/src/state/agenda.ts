/** Lo que el calendario guarda en la demo: eventos creados, cambiados o borrados. Sin React. */
import { TODAY, toDay, WORKDAY } from '@/data/build'
import type { CalendarItem, Dataset } from '@/data/types'
import type { Overlay } from './overlay'

/** Reuniones de partida, con lo que se ha cambiado, añadido o borrado. */
export function agenda(base: CalendarItem[], blocks: CalendarItem[], o: Overlay): CalendarItem[] {
  const skip = new Set([...o.events.map((e) => e.id), ...o.eventsOut])
  return [...[...base, ...blocks].filter((c) => !skip.has(c.id)), ...o.events]
}
/** Guarda uno o varios eventos: los nuevos se añaden y los que ya estaban se sustituyen. */
export const putEvents = (o: Overlay, rows: CalendarItem[]): Partial<Overlay> => ({
  events: [...o.events.filter((e) => !rows.some((r) => r.id === e.id)), ...rows],
  blocks: o.blocks.filter((b) => !rows.some((r) => r.id === `foco-${b}`)),
})
export const dropEvents = (o: Overlay, ids: string[]): Partial<Overlay> => ({
  events: o.events.filter((e) => !ids.includes(e.id)),
  eventsOut: [...o.eventsOut, ...ids.filter((id) => !id.startsWith('foco-'))],
  blocks: o.blocks.filter((b) => !ids.includes(`foco-${b}`)),
})
/** Un evento privado, para quien no está en él, es solo «Ocupado». */
export const conPrivados = (ds: Dataset, personId: string): Dataset =>
  ds.calendar.some((c) => c.private && !c.attendeeIds.includes(personId))
    ? { ...ds, calendar: ds.calendar.map((c) => (c.private && !c.attendeeIds.includes(personId) ? { id: c.id, title: 'Ocupado', start: c.start, end: c.end, allDay: c.allDay, weekday: c.weekday, kind: 'personal', attendeeIds: c.attendeeIds, place: '', private: true } : c)) }
    : ds
/** 0 = lunes … 4 = viernes de la semana que enseñan Hoy y la Cabina; -1 si cae fuera o dura todo el día. */
export function weekdayOf(start: Date, allDay?: boolean): number {
  const monday = new Date(WORKDAY.getFullYear(), WORKDAY.getMonth(), WORKDAY.getDate() - WORKDAY.getDay() + 1)
  const n = Math.round((new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime() - monday.getTime()) / 86_400_000)
  return allDay || n < 0 || n > 4 ? -1 : n
}
export const today = toDay(TODAY)
