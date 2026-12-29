/** Fechas libres para dar un servicio: días seguidos en los que una de las personas que lo da trabaja y no tiene nada largo. */
import { TODAY, toDay } from '@/data/build'
import { masDias } from '@/data/facturacion'
import type { Oferta } from '@/data/ofertas'
import type { Dataset, Day } from '@/data/types'
import { fmtDate } from './format'
import { shiftOn } from './horarios'

export interface Hueco { from: Day; to: Day; personId: string }
/** Con tres horas seguidas o más, o todo el día, ese día ya no se puede dar nada. */
const LARGO = 180
export const ocupado = (ds: Dataset, personId: string, d: Day) => (ds.items ?? []).some((i) => i.kind !== 'tarea' && !i.done && i.day && i.who.includes(personId) && i.day <= d && (i.last ?? i.day) >= d && (!i.time || i.min >= LARGO))
export const libre = (ds: Dataset, personId: string, d: Day) => !!shiftOn(ds, personId, d) && !ocupado(ds, personId, d)
/** Quién puede ese tramo, o nadie. */
export const quien = (ds: Dataset, o: Oferta, from: Day, n = o.dias?.[0] ?? 1) => o.who.find((p) => Array.from({ length: n }, (_, k) => masDias(from, k)).every((d) => libre(ds, p, d)))
export function huecos(ds: Dataset, o: Oferta | undefined, cuantos = 4): Hueco[] {
  if (!o || o.kind !== 'servicio' || !o.dias) return []
  const n = o.dias[0], out: Hueco[] = []
  // Dos días de margen para prepararlo, y como mucho cuatro meses.
  for (let d = masDias(toDay(TODAY), 3), k = 0; k < 120 && out.length < cuantos; k++, d = masDias(d, 1)) {
    const personId = quien(ds, o, d, n)
    if (!personId) continue
    const to = masDias(d, n - 1)
    out.push({ from: d, to, personId })
    k += n - 1; d = to
  }
  return out
}
export const textoHueco = (h: Pick<Hueco, 'from' | 'to'>) => {
  if (h.from === h.to) return fmtDate(h.from)
  const a = fmtDate(h.from).split(' '), b = fmtDate(h.to).split(' ')
  return `${a[2] !== b[2] ? a.join(' ') : a[1] !== b[1] ? a.slice(0, 2).join(' ') : a[0]} al ${b.join(' ')}`
}
