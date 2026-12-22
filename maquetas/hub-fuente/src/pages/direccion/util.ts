import { LAST_WORKDAY, TODAY, WORKDAY } from '@/data/build'
import type { Dataset, Person } from '@/data/types'
import { directors } from '@/lib/selectors'

/** Nombre de pila. */
export const shortName = (p: Person): string => p.name.split(' ')[0]
/** "Laura", o "Vincent y Alejandro" cuando la Cabina es de los dos. */
export const directorNames = (ds: Dataset): string => directors(ds).map((p) => shortName(p)).join(' y ')

/** En fin de semana o festivo la demo enseña el siguiente día laborable. */
export const isWeekend = TODAY.getTime() !== WORKDAY.getTime()

/** Días naturales hasta el último día laborable, para que "desde ayer" no salga vacío un lunes. */
export const lastWorkday = (() => {
  const days = Math.round((TODAY.getTime() - LAST_WORKDAY.getTime()) / 86400000)
  return { days, label: days === 1 ? 'desde ayer' : `desde el ${new Intl.DateTimeFormat('es-ES', { weekday: 'long' }).format(LAST_WORKDAY)}` }
})()

export const hoursBetween = (start: string, end: string): number => (new Date(end).getTime() - new Date(start).getTime()) / 3600000
