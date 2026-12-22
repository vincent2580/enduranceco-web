/** Fechas, importes y plurales en español. */
import { TODAY, toDay } from '@/data/build'
import type { Day, ISO } from '@/data/types'

const parse = (v: Day | ISO): Date => (v.length === 10 ? new Date(Number(v.slice(0, 4)), Number(v.slice(5, 7)) - 1, Number(v.slice(8))) : new Date(v))
const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-ES', o)
const short = f({ day: 'numeric', month: 'short' })
const shortYear = f({ day: 'numeric', month: 'short', year: 'numeric' })
const long = f({ weekday: 'long', day: 'numeric', month: 'long' })
const hm = f({ hour: '2-digit', minute: '2-digit', hour12: false })
const weekday = f({ weekday: 'long' })

export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** Días naturales desde hoy: 0 hoy, 1 mañana, -1 ayer. */
export const daysFromToday = (v: Day | ISO): number => Math.round((parse(toDay(parse(v))).getTime() - TODAY.getTime()) / 86400000)

/** "7 ene" (con año si no es el actual). */
export const fmtDate = (v: Day | ISO): string => (parse(v).getFullYear() === TODAY.getFullYear() ? short : shortYear).format(parse(v))
/** "martes, 22 de diciembre" */
export const fmtLong = (v: Day | ISO): string => long.format(parse(v))
/** "09:15" */
export const fmtTime = (v: ISO): string => hm.format(parse(v))
/** "hoy", "mañana", "ayer", "el jueves", "7 ene". Para vencimientos y contactos. */
export function fmtDay(v: Day | ISO): string {
  const n = daysFromToday(v)
  if (n === 0) return 'hoy'
  if (n === 1) return 'mañana'
  if (n === -1) return 'ayer'
  if (n > 1 && n < 7) return `el ${weekday.format(parse(v))}`
  return fmtDate(v)
}
/** "hoy, 09:15" / "ayer, 17:10" / "17 dic, 11:00". Para mensajes y actividad. */
export function fmtWhen(v: ISO): string {
  const n = daysFromToday(v)
  const d = n === 0 ? 'hoy' : n === -1 ? 'ayer' : n > -7 && n < 0 ? weekday.format(parse(v)) : fmtDate(v)
  return `${d}, ${fmtTime(v)}`
}
/** "desde hoy", "desde ayer", "desde hace 4 días". */
export function fmtSince(v: ISO): string {
  const n = -daysFromToday(v)
  return n <= 0 ? 'desde hoy' : n === 1 ? 'desde ayer' : `desde hace ${n} días`
}
export const fmtAgo = (v: ISO): string => {
  const n = -daysFromToday(v)
  return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`
}

const eur = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 })
const dec = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
/** 38000 → "38.000 €" */
export const fmtMoney = (n: number): string => `${eur.format(n)} €`
/** 126600 → "127 mil €" */
export const fmtMoneyShort = (n: number): string => (n >= 10000 ? `${eur.format(Math.round(n / 1000))} mil €` : fmtMoney(n))
/** 2.5 → "2,5 h" */
export const fmtHours = (h: number): string => `${dec.format(h)} h`
/** 90 → "1 h 30 min" */
export const fmtMinutes = (m: number): string => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`)
/** plural(1, 'tarea') → "1 tarea"; plural(3, 'decisión', 'decisiones') */
export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`
