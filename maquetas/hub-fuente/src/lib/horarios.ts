/** Quién trabaja cada día y a qué horas. */
import { masDias } from '@/data/facturacion'
import { esFestivo } from '@/data/build'
import type { Absence, Dataset, Day, Shift } from '@/data/types'

export const KIND: Record<Absence['kind'], { label: string; tone: string }> = {
  vacaciones: { label: 'Vacaciones', tone: 'bg-primary-soft text-primary' },
  permiso: { label: 'Permiso', tone: 'bg-info-soft text-info' },
  baja: { label: 'Baja', tone: 'bg-warn-soft text-warn' },
}
export const aDate = (d: Day) => new Date(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8)))
export const absenceOn = (ds: Dataset, personId: string, d: Day) => ds.absences.find((a) => a.personId === personId && a.from <= d && a.to >= d)
/** Tramos de ese día, o null si no trabaja (fin de semana, festivo, su horario o una ausencia). */
export function shiftOn(ds: Dataset, personId: string, d: Day): Shift {
  const w = (aDate(d).getDay() + 6) % 7
  return w > 4 || esFestivo(d) || absenceOn(ds, personId, d) ? null : (ds.shifts[personId]?.[w] ?? null)
}
export const hora = (t: string) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60
export const horas = (s: Shift) => (s ?? []).reduce((n, [a, b]) => n + hora(b) - hora(a), 0)
/** Días laborables de una ausencia. */
export const laborables = (from: Day, to: Day) => { let n = 0; for (let d = from; d <= to; d = masDias(d, 1)) if (![0, 6].includes(aDate(d).getDay()) && !esFestivo(d)) n++; return n }
/** Las semanas de un mes, de lunes a domingo. */
export function semanas(y: number, m: number): Date[][] {
  const first = new Date(y, m, 1), start = new Date(y, m, 1 - ((first.getDay() + 6) % 7)), out: Date[][] = []
  for (let i = 0; i === 0 || new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * 7) <= new Date(y, m + 1, 0); i++) out.push(Array.from({ length: 7 }, (_, k) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * 7 + k)))
  return out
}
