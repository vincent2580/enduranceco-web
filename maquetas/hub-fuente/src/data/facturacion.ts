/** Facturas y gastos de los últimos 12 meses. Todo inventado; lo facturado de cada contrato en vigor suma siempre su `invoiced`. */
import { gastoAnuncios } from './captacion'
import { NOW, TODAY, toDay } from './build'
import type { Contract, Day, Expense, ExpenseCategory, Invoice, Org, Project, Servicio, SkinId } from './types'
import { servicio } from './servicios'

export const IVA = 0.21
/** Días que tiene el cliente para pagar. */
export const PLAZO = 15
const HOY = toDay(TODAY)
export const masDias = (d: Day, n: number): Day => toDay(new Date(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8)) + n))
/** Día `d` de hace `m` meses. */
const enMes = (m: number, d: number): Day => toDay(new Date(NOW.getFullYear(), NOW.getMonth() - m, d))
const cent = (n: number) => Math.round(n * 100) / 100

/** Trabajos ya terminados, del mes más antiguo al actual: [día, cliente, servicio, base]. Los clientes, por número en CLIENTES. */
const HECHO: [number, number, Servicio, number][][] = [
  [[6, 0, 'taller', 4200], [14, 1, 'consultoria', 7800], [22, 5, 'curso', 870]],
  [[4, 2, 'crm', 6400], [12, 3, 'taller', 4600], [20, 4, 'charla', 900], [25, 5, 'curso', 1160]],
  [[5, 1, 'consultoria', 7800], [13, 0, 'taller', 4200], [21, 2, 'crm', 3200]],
  [[7, 4, 'taller', 5400], [16, 3, 'charla', 900], [23, 2, 'crm', 7100], [26, 5, 'curso', 1450]],
  [[3, 0, 'consultoria', 8600], [11, 4, 'taller', 5400], [19, 1, 'charla', 900], [24, 5, 'curso', 870]],
  [[6, 3, 'taller', 4600], [15, 2, 'crm', 3200], [22, 5, 'curso', 580]],
  [[8, 1, 'charla', 900], [17, 0, 'consultoria', 8600], [25, 5, 'curso', 1160]],
  [[5, 4, 'taller', 5400], [12, 2, 'crm', 6900], [20, 3, 'consultoria', 7200]],
  [[4, 0, 'taller', 4200], [13, 1, 'consultoria', 6800], [21, 5, 'curso', 1740]],
  [[7, 3, 'taller', 4600], [14, 2, 'crm', 6900], [22, 4, 'charla', 900], [27, 5, 'curso', 1160]],
  [[6, 1, 'taller', 5200], [18, 0, 'charla', 900], [24, 5, 'curso', 870]],
  [[1, 5, 'curso', 870], [2, 1, 'consultoria', 6800], [3, 4, 'charla', 900], [10, 2, 'crm', 2400], [17, 5, 'curso', 1160]],
]
const CLIENTES: Record<SkinId, string[]> = {
  endurance: ['Asesoría Puente Largo', 'Grupo Textil Arenal', 'Talleres Umbría', 'Farmacias Alba Clara', 'Residencias Monte Sereno', 'Alumnos del curso'],
  generico: ['Imprenta Dos Ríos', 'Logística Mar Adentro', 'Clínicas Prado Alto', 'Cafés La Loma', 'Muebles Valle Hondo', 'Alumnos del curso'],
}
/** Contratos con la primera factura sin cobrar y fuera de plazo. */
const VENCIDAS = ['k-calanueva', 'k-rumbo', 'k-marola', 'k-encina']

export function facturas(skin: SkinId, contracts: Contract[], orgs: Omit<Org, 'lastContact'>[], projects: Project[]): Invoice[] {
  type Fila = Omit<Invoice, 'id' | 'number' | 'vat' | 'due'>
  const rows: Fila[] = HECHO.flatMap((mes, i) => mes.map(([d, c, service, base]): Fila => {
    const date = enMes(11 - i, d), paga = masDias(date, 6 + ((d * 5 + c) % 8))
    return { orgId: null, client: CLIENTES[skin][c], service, concept: servicio(service), date, base, paidOn: paga <= HOY ? paga : null }
  })).filter((r) => r.date <= HOY)
  for (const k of contracts) {
    if (!k.invoiced) continue
    const service = projects.find((p) => p.id === k.projectId)!.service
    const fechas = [3, 33, 63].map((n) => masDias(k.start, n)).filter((d) => d <= HOY)
    const n = fechas.length || 1, parte = Math.floor(k.invoiced / n)
    for (let i = 0; i < n; i++) {
      const date = fechas[i] ?? k.start, paga = masDias(date, 9 + ((i * 3 + k.id.length) % 5))
      rows.push({
        orgId: k.orgId, client: orgs.find((o) => o.id === k.orgId)!.name, projectId: k.projectId, contractId: k.id, service, date, base: i === n - 1 ? k.invoiced - parte * (n - 1) : parte,
        concept: `${k.title}${n > 1 ? `, parte ${i + 1}` : ''}`, paidOn: (VENCIDAS.includes(k.id) && i === 0) || paga > HOY ? null : paga,
      })
    }
  }
  const año: Record<string, number> = {}
  return rows.sort((a, b) => a.date.localeCompare(b.date)).map((r) => {
    const y = r.date.slice(0, 4), number = `${y}-${String((año[y] = (año[y] ?? 0) + 1)).padStart(3, '0')}`
    return { ...r, id: `f-${number}`, number, vat: cent(r.base * IVA), due: masDias(r.date, PLAZO) }
  }).reverse()
}

const FIJOS: [day: number, concept: string, provider: string, category: ExpenseCategory, base: number, iva: number, irpf: number][] = [
  [1, 'Alquiler de la oficina', 'Inmuebles Plaza Alta', 'Alquiler', 950, IVA, 0.19],
  [5, 'Programas y suscripciones', 'Varios', 'Programas', 310, IVA, 0],
  [10, 'Gestoría', 'Gestoría Vera', 'Gestoría', 180, IVA, 0],
  [26, 'Seguridad Social', 'Seguridad Social', 'Seguridad Social', 2480, 0, 0],
  [27, 'Nóminas del equipo', 'Equipo', 'Nóminas', 8200, 0, 0.13],
]
const VIAJES = [240, 310, 420, 280, 510, 190, 160, 370, 440, 390, 520, 260]
export const gastos = (): Expense[] =>
  VIAJES.flatMap((_, i) => {
    const m = 11 - i, ads = gastoAnuncios(enMes(m, 1).slice(0, 7))
    const mes: typeof FIJOS = [...FIJOS, [15, 'Anuncios en redes', 'Redes sociales', 'Publicidad', ads, IVA, 0], [20, 'Desplazamientos a clientes', 'Trenes y gasolina', 'Viajes', VIAJES[i], 0.1, 0], ...(i % 3 === 1 ? [[9, 'Material para talleres', 'Papelería Norte', 'Material', 145, IVA, 0] as (typeof FIJOS)[number]] : [])]
    return mes.map(([d, concept, provider, category, base, iva, irpf], k): Expense => ({ id: `g-${m}-${k}`, date: enMes(m, d), concept, provider, category, base, vat: cent(base * iva), withheld: cent(base * irpf) }))
  }).filter((g) => g.date <= HOY).sort((a, b) => b.date.localeCompare(a.date))
