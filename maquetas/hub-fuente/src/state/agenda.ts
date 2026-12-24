/** Ayudas del calendario. Sin React. Los eventos se guardan en tareas.ts, como todo lo demás. */
import { TODAY, toDay, WORKDAY } from '@/data/build'
import type { Dataset } from '@/data/types'

/** Un evento privado, para quien no está en él, es solo «Ocupado». */
export function conPrivados(ds: Dataset, personId: string): Dataset {
  const items = ds.items ?? []
  const hidden = new Set(items.filter((i) => i.private && !i.who.includes(personId)).map((i) => i.id))
  if (!hidden.size) return ds
  return {
    ...ds,
    calendar: ds.calendar.map((c) => (hidden.has(c.id) ? { id: c.id, title: 'Ocupado', start: c.start, end: c.end, allDay: c.allDay, weekday: c.weekday, kind: 'personal', attendeeIds: c.attendeeIds, place: '', private: true } : c)),
    // De una tarea privada no queda ni el hueco.
    items: items.filter((i) => !hidden.has(i.id) || i.kind !== 'tarea').map((i) => (hidden.has(i.id) ? { id: i.id, kind: 'reservado', title: 'Ocupado', day: i.day, last: i.last, time: i.time, min: i.min, who: i.who, done: i.done, private: true, from: i.from } : i)),
  }
}
/** 0 = lunes … 4 = viernes de la semana que enseñan Hoy y la Cabina; -1 si cae fuera o dura todo el día. */
export function weekdayOf(start: Date, allDay?: boolean): number {
  const monday = new Date(WORKDAY.getFullYear(), WORKDAY.getMonth(), WORKDAY.getDate() - WORKDAY.getDay() + 1)
  const n = Math.round((new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime() - monday.getTime()) / 86_400_000)
  return allDay || n < 0 || n > 4 ? -1 : n
}
export const today = toDay(TODAY)
