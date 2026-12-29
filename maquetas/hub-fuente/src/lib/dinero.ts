/** Cuentas de Facturación. Todas las pantallas sacan de aquí las cifras, para que siempre coincidan. */
import { NOW, TODAY, toDay } from '@/data/build'
import type { Dataset, Day, Expense, ExpenseCategory, Invoice } from '@/data/types'
import type { Tone } from './constants'
import { daysFromToday } from './format'

const HOY = toDay(TODAY)
export const suma = <T>(rows: T[], f: (r: T) => number) => rows.reduce((n, r) => n + f(r), 0)
export const totalOf = (f: Invoice) => f.base + f.vat
export const vencida = (f: Invoice) => !f.paidOn && f.due < HOY
export const vencidas = (ds: Dataset) => ds.invoices.filter(vencida)
export type EstadoFactura = 'Cobrada' | 'Pendiente' | 'Vencida'
export const estadoDe = (f: Invoice): EstadoFactura => (f.paidOn ? 'Cobrada' : vencida(f) ? 'Vencida' : 'Pendiente')
export const TONO: Record<EstadoFactura, Tone> = { Cobrada: 'ok', Pendiente: 'neutral', Vencida: 'bad' }
/** Días de retraso de una factura vencida. */
export const retraso = (f: Invoice) => (vencida(f) ? -daysFromToday(f.due) : 0)

/** Ingresos y gastos sin IVA. Cobrado y pendiente son de las facturas emitidas en el periodo. */
export function resumen(ds: Dataset, dentro: (d: Day) => boolean) {
  const f = ds.invoices.filter((x) => dentro(x.date)), g = ds.expenses.filter((x) => dentro(x.date))
  const facturado = suma(f, (x) => x.base), gastos = suma(g, (x) => x.base), cobrado = suma(f.filter((x) => x.paidOn), (x) => x.base)
  return { facturado, gastos, cobrado, pendiente: facturado - cobrado, vencido: suma(f.filter(vencida), (x) => x.base), margen: facturado - gastos, pct: facturado ? Math.round(((facturado - gastos) / facturado) * 100) : 0, facturas: f, cargos: g }
}
export interface MesDinero { key: string; label: string; ingresos: number; gastos: number }
/** Los últimos `n` meses, del más antiguo al actual. */
export const porMes = (ds: Dataset, n = 12): MesDinero[] =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() - n + 1 + i, 1), key = toDay(d).slice(0, 7)
    const r = resumen(ds, (x) => x.startsWith(key))
    return { key, label: new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(d), ingresos: r.facturado, gastos: r.gastos }
  })
export const porCategoria = (g: Expense[]): { category: ExpenseCategory; total: number }[] => {
  const m = new Map<ExpenseCategory, number>()
  for (const x of g) m.set(x.category, (m.get(x.category) ?? 0) + x.base)
  return [...m].map(([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total)
}

// --- Impuestos -------------------------------------------------------------------------------------------------------
export interface Trimestre { year: number; q: 1 | 2 | 3 | 4 }
export const trimestreDe = (d: Date): Trimestre => ({ year: d.getFullYear(), q: (Math.floor(d.getMonth() / 3) + 1) as Trimestre['q'] })
export const restaTrimestre = ({ year, q }: Trimestre, n: number): Trimestre => trimestreDe(new Date(year, (q - 1 - n) * 3, 1))
/** Si el plazo cae en fin de semana, pasa al siguiente día laborable. */
const habil = (y: number, m: number, d: number): Day => { const x = new Date(y, m, d); while ([0, 6].includes(x.getDay())) x.setDate(x.getDate() + 1); return toDay(x) }
export interface Modelo { id: string; model: string; name: string; about: string; lines: [string, number][]; result: number; due: Day; filed: boolean }
/** Los modelos de un trimestre, calculados con sus facturas y gastos. Orientativo: lo confirma la gestoría. */
export function modelos(ds: Dataset, t: Trimestre, filed: string[]): Modelo[] {
  const a = toDay(new Date(t.year, (t.q - 1) * 3, 1)), b = toDay(new Date(t.year, t.q * 3, 0)), en = (d: Day) => d >= a && d <= b
  const f = ds.invoices.filter((x) => en(x.date)), g = ds.expenses.filter((x) => en(x.date))
  const rep = suma(f, (x) => x.vat), sop = suma(g, (x) => x.vat)
  const nom = suma(g.filter((x) => x.category === 'Nóminas'), (x) => x.withheld), alq = suma(g.filter((x) => x.category === 'Alquiler'), (x) => x.withheld)
  const cierre = t.q === 4
  const plazo = (dia: number) => (cierre ? habil(t.year + 1, 0, dia) : habil(t.year, t.q * 3, dia))
  const m = (model: string, name: string, about: string, lines: [string, number][], result: number, due: Day): Modelo => {
    const id = `${model}-${t.year}-${t.q}`
    // Lo de trimestres anteriores ya vencidos se da por presentado.
    return { id, model, name, about, lines, result, due, filed: filed.includes(id) || due < HOY }
  }
  return [
    m('303', 'IVA', 'El que cobráis menos el que pagáis.', [['IVA de vuestras facturas', rep], ['IVA de vuestros gastos', -sop]], rep - sop, plazo(cierre ? 30 : 20)),
    m('111', 'IRPF de nóminas', 'Lo que se retiene al equipo.', [['Retenido en nóminas', nom]], nom, plazo(20)),
    m('115', 'IRPF del alquiler', 'Lo que se retiene al dueño de la oficina.', [['Retenido en el alquiler', alq]], alq, plazo(20)),
  ]
}
/** Los próximos plazos sin presentar: el trimestre pasado, si aún está a tiempo, y el actual. */
export const plazos = (ds: Dataset, filed: string[]): Modelo[] => {
  const hoy = trimestreDe(TODAY)
  return [...modelos(ds, restaTrimestre(hoy, 1), filed), ...modelos(ds, hoy, filed)].filter((m) => !m.filed).sort((x, y) => x.due.localeCompare(y.due))
}
