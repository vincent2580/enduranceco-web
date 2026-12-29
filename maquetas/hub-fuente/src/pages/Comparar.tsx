/** Cruzar dos cifras del negocio. Con unidades distintas se compara el ritmo: el primer mes vale 100. */
import { useState } from 'react'
import { Lineas, LeyendaSeries } from '@/components/graficas'
import { Card, CardHeader } from '@/components/ui'
import { TODAY, toDay } from '@/data/build'
import { organico, pagado } from '@/data/captacion'
import { masDias } from '@/data/facturacion'
import { resumen } from '@/lib/dinero'
import { fmtDate, fmtMoney } from '@/lib/format'
import { useHub } from '@/state/hub'
import { Select } from './slack/campos'

const N = 6, HOY = toDay(TODAY)
type Id = 'ingresos' | 'gastos' | 'margen' | 'leads' | 'visitas' | 'clientes' | 'anuncios'
const euro = (v: number) => fmtMoney(v)
const CIFRAS: { id: Id; label: string; ver: (v: number) => string }[] = [
  { id: 'ingresos', label: 'Ingresos', ver: euro }, { id: 'gastos', label: 'Gastos', ver: euro }, { id: 'margen', label: 'Margen', ver: euro },
  { id: 'leads', label: 'Leads', ver: String }, { id: 'clientes', label: 'Clientes nuevos', ver: String }, { id: 'visitas', label: 'Visitas a la web', ver: String }, { id: 'anuncios', label: 'Inversión en anuncios', ver: euro },
]
export function Comparar() {
  const { ds, skin } = useHub()
  const [a, setA] = useState<Id>('leads'), [b, setB] = useState<Id>('ingresos')
  // Tramos de 30 días, del más antiguo al de hoy, para que todas las cifras midan lo mismo.
  const tramos = Array.from({ length: N }, (_, i) => {
    const antes = (N - 1 - i) * 30, hasta = masDias(HOY, -antes), desde = masDias(hasta, -29), r = resumen(ds, (d) => d >= desde && d <= hasta), o = organico({ dias: 30, antes }), p = pagado({ dias: 30, antes })
    return { desde, hasta, ingresos: r.facturado, gastos: r.gastos, margen: r.margen, leads: o.leads + p.leads, clientes: o.clients + p.clients, visitas: o.visits + p.visits, anuncios: p.spend } satisfies Record<Id, number> & { desde: string; hasta: string }
  })
  const euros = (id: Id) => CIFRAS.find((c) => c.id === id)!.ver === euro, juntas = euros(a) === euros(b) && euros(a)
  const serie = (id: Id, color: string) => {
    const c = CIFRAS.find((x) => x.id === id)!, v = tramos.map((t) => t[id]), base = v.find((x) => x > 0) ?? 1
    return { ...c, name: c.label, color, v, data: juntas ? v : v.map((x) => Math.round((x / base) * 100)), ver: (i: number) => c.ver(v[i]), cambio: Math.round(((v[N - 1] - base) / base) * 100) }
  }
  const s = [serie(a, skin.colors.primary), ...(a === b ? [] : [serie(b, skin.chart[2])])]
  const elige = (v: Id, on: (v: Id) => void, label: string) => <span className="w-48 max-sm:w-full"><Select aria-label={label} value={v} onChange={on} options={CIFRAS.map((c) => ({ value: c.id, label: c.label }))} /></span>
  return (
    <Card data-comparar>
      <CardHeader title="Comparar" text={juntas ? 'Últimos seis meses, en tramos de 30 días.' : 'Son cifras distintas, así que se compara el ritmo: el primer tramo vale 100.'} action={<LeyendaSeries series={s} />} />
      <div className="flex flex-wrap items-center gap-2 px-5 pb-3">{elige(a, setA, 'Primera cifra')}<span className="text-sm text-muted-foreground">con</span>{elige(b, setB, 'Segunda cifra')}</div>
      <div className="px-4"><Lineas aria="Comparación." series={s} labels={tramos.map((t) => fmtDate(t.hasta).split(' ').slice(0, 2).join(' '))} titulos={tramos.map((t) => `Del ${fmtDate(t.desde)} al ${fmtDate(t.hasta)}`)} eje={juntas ? (v) => (v ? `${Math.round(v / 1000)} mil` : '0') : String} alto={220} /></div>
      <dl className="grid gap-x-8 gap-y-1 border-t px-5 py-3 text-sm sm:grid-cols-2">{s.map((x) => <div key={x.id} className="flex items-baseline justify-between gap-3"><dt>{x.label}, último tramo</dt><dd className="tnum font-semibold">{x.ver(N - 1)} <span className="font-normal text-muted-foreground">{x.cambio ? `${Math.abs(x.cambio)} % ${x.cambio > 0 ? 'más' : 'menos'} que al empezar` : 'igual que al empezar'}</span></dd></div>)}</dl>
    </Card>
  )
}
