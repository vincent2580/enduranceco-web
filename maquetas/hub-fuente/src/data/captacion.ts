/** De dónde salen los leads: lo orgánico y los anuncios, día a día. TODO es inventado. Las cifras son siempre las mismas. */
import { TODAY, toDay } from './build'
import { NETS, SERIES } from './trafico'
import type { Day } from './types'

export type PlataformaId = 'linkedin' | 'meta' | 'google' | 'youtube'
export const PLATAFORMAS: { id: PlataformaId; name: string }[] = [
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'meta', name: 'Instagram y Facebook' },
  { id: 'google', name: 'Google' },
  { id: 'youtube', name: 'YouTube' },
]
export const plataforma = (id: PlataformaId) => PLATAFORMAS.find((p) => p.id === id)!.name

export type EstadoCampana = 'activa' | 'pausa' | 'terminada'
export interface Campana {
  id: string
  name: string
  platform: PlataformaId
  /** Formulario al que lleva. */
  form: string
  status: EstadoCampana
  /** Euros al día. */
  budget: number
  /** Empezó hace estos días y, si ya no está en marcha, paró hace estos otros. */
  desde: number
  hasta?: number
  /** Al mes, en marcha. */
  base: { spend: number; imp: number; clicks: number; leads: number; clients: number }
}
export const CAMPANAS = (): Campana[] => [
  { id: 'c-ebook', name: 'Ebook para quien vende', platform: 'meta', form: 'ebook', status: 'activa', budget: 4, desde: 400, base: { spend: 112, imp: 24600, clicks: 520, leads: 31, clients: 0.75 } },
  { id: 'c-taller', name: 'Taller para equipos de venta', platform: 'linkedin', form: 'taller', status: 'activa', budget: 5, desde: 110, base: { spend: 142, imp: 11800, clicks: 126, leads: 6, clients: 0.6 } },
  { id: 'c-charla', name: 'Charla para tu evento', platform: 'google', form: 'charla', status: 'activa', budget: 3, desde: 62, base: { spend: 78, imp: 5200, clicks: 94, leads: 4, clients: 0.45 } },
  { id: 'c-curso', name: 'Curso, primera lección gratis', platform: 'youtube', form: 'curso', status: 'activa', budget: 2, desde: 45, base: { spend: 58, imp: 13900, clicks: 171, leads: 9, clients: 0.7 } },
  { id: 'c-crm', name: 'CRM a medida, demo de 15 minutos', platform: 'linkedin', form: 'crm', status: 'pausa', budget: 4, desde: 130, hasta: 12, base: { spend: 104, imp: 7600, clicks: 71, leads: 2, clients: 0.2 } },
  { id: 'c-consultoria', name: 'Consultoría para directores', platform: 'linkedin', form: 'consultoria', status: 'terminada', budget: 6, desde: 260, hasta: 75, base: { spend: 176, imp: 9300, clicks: 88, leads: 3, clients: 0.3 } },
  { id: 'c-verano', name: 'Taller de otoño', platform: 'google', form: 'taller', status: 'terminada', budget: 8, desde: 400, hasta: 140, base: { spend: 230, imp: 12100, clicks: 168, leads: 7, clients: 0.5 } },
]

/** Lo que llega sin pagar a cada formulario, al mes. Las descargas del ebook salen de las redes. */
const ORGANICO: Record<string, { leads: number; clients: number }> = {
  ebook: { leads: 0, clients: 1.1 }, taller: { leads: 7, clients: 0.8 }, charla: { leads: 5, clients: 0.7 }, curso: { leads: 9, clients: 0.9 }, crm: { leads: 4, clients: 0.35 }, consultoria: { leads: 4, clients: 0.5 },
}

export interface Suma { imp: number; visits: number; spend: number; leads: number; clients: number }
export const CERO: Suma = { imp: 0, visits: 0, spend: 0, leads: 0, clients: 0 }
export const mas = (a: Suma, b: Suma): Suma => ({ imp: a.imp + b.imp, visits: a.visits + b.visits, spend: a.spend + b.spend, leads: a.leads + b.leads, clients: a.clients + b.clients })
interface Fila extends Suma { day: Day; form: string; /** Falta en lo orgánico. */ campana?: string }

const DIAS = 400
/** `i` cuenta desde el día más antiguo; el último es hoy. */
const fecha = (i: number) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - (DIAS - 1 - i))
function serie(k: number, base: Suma, form: string, campana?: Campana): Fila[] {
  const acc: Suma = { ...CERO, leads: 0.5, clients: (k * 0.37) % 1 }, out: Fila[] = []
  for (let i = 0; i < DIAS; i++) {
    const hace = DIAS - 1 - i
    if (campana && (hace > campana.desde || hace <= (campana.hasta ?? -1))) continue
    const d = fecha(i), w = ((0.68 + (0.34 * i) / DIAS) * (1 + 0.24 * Math.sin(i * (0.8 + k * 0.11) + k)) * (d.getDay() % 6 === 0 ? 0.6 : 1.16)) / 30
    const fila = { day: toDay(d), form, campana: campana?.id } as Fila
    for (const key of Object.keys(CERO) as (keyof Suma)[]) {
      const next = acc[key] + base[key] * w
      fila[key] = Math.floor(next) - Math.floor(acc[key])
      acc[key] = next
    }
    out.push(fila)
  }
  return out
}
const PAGADO: Fila[] = CAMPANAS().flatMap((c, k) => serie(k, { ...c.base, visits: c.base.clicks }, c.form, c))
const GRATIS: Fila[] = [
  ...Object.entries(ORGANICO).flatMap(([form, b], k) => serie(k + 9, { ...CERO, ...b, visits: 0 }, form)),
  ...SERIES.map((r): Fila => NETS.reduce((x, n) => ({ ...x, imp: x.imp + r.nets[n.id].reach, visits: x.visits + r.nets[n.id].visits, leads: x.leads + r.nets[n.id].leads }), { ...CERO, day: r.day, form: 'ebook' } as Fila)),
]

/** Un tramo de días contando hacia atrás: `dias` = 30 y `antes` = 30 son los 30 anteriores a los últimos 30. */
export interface Tramo { dias: number; antes?: number }
const dentro = ({ dias, antes = 0 }: Tramo) => {
  const a = toDay(fecha(DIAS - antes - dias)), b = toDay(fecha(DIAS - 1 - antes))
  return (r: Fila) => r.day >= a && r.day <= b
}
const suma = (rows: Fila[]) => rows.reduce<Suma>(mas, CERO)
export const organico = (t: Tramo, form?: string) => suma(GRATIS.filter((r) => dentro(t)(r) && (!form || r.form === form)))
export const pagado = (t: Tramo, form?: string) => suma(PAGADO.filter((r) => dentro(t)(r) && (!form || r.form === form)))
export const deCampana = (id: string, t: Tramo) => suma(PAGADO.filter((r) => r.campana === id && dentro(t)(r)))
export const activasHace = (list: Campana[], dias: number) => list.filter((c) => c.desde >= dias && (c.hasta ?? -1) < dias).length
/** Lo gastado en anuncios en un mes («2026-12»). Es la partida «Publicidad» de Facturación. */
export const gastoAnuncios = (mes: string) => suma(PAGADO.filter((r) => r.day.startsWith(mes))).spend
/** Leads por semana, de la más antigua a la actual. */
export const semanas = (n: number) => Array.from({ length: n }, (_, i) => {
  const t = { dias: 7, antes: (n - 1 - i) * 7 }
  return { day: toDay(fecha(DIAS - t.antes - 7)), organico: organico(t).leads, pagado: pagado(t).leads }
})
