import { ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { BarraPeriodo, usePeriodo } from '@/components/periodo'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import type { Invoice } from '@/data/types'
import { plazos, porCategoria, porMes, resumen, suma, totalOf, vencida } from '@/lib/dinero'
import { fmtDate, fmtMoney, plural } from '@/lib/format'
import { useHub } from '@/state/hub'
import { FacturaDialog, NuevaFactura, useCobrar } from './facturacion/Dialogos'
import { Barras } from '@/components/graficas'
import { Cabecera, Caja, Cifra, EstadoFactura, euros, GraficoMeses, Leyenda, Reparto } from './facturacion/piezas'

const Ver = ({ to, children }: { to: string; children: string }) => <Link to={to} className="flex items-center gap-1 pt-0.5 text-[13px] font-medium text-primary hover:underline">{children}<ArrowRight size={14} aria-hidden /></Link>

/** Todo lo de dinero en una pantalla: cuatro cifras, el año en una gráfica y un resumen de cada apartado. */
export default function Facturacion() {
  const { ds } = useHub()
  const { cobrar } = useCobrar()
  const p = usePeriodo('mes')
  const [open, setOpen] = useState<Invoice | null>(null)
  const [nueva, setNueva] = useState(false)
  const r = resumen(ds, p.dentro)
  const debe = ds.invoices.filter((f) => !f.paidOn).sort((a, b) => a.due.localeCompare(b.due))
  const pagos = plazos(ds, ds.filed ?? []).slice(0, 3)
  const n = (x: Invoice[]) => plural(x.length, 'factura')
  const fila = 'flex w-full items-center gap-3 py-2.5 text-left text-sm'
  return (
    <>
      <Cabecera title="Facturación" text="Importes inventados y sin IVA, salvo donde se indica." actions={<Button onClick={() => setNueva(true)}>Factura nueva</Button>} />
      <BarraPeriodo p={p} tramos={['mes', 'trimestre', 'año']} className="mb-4" />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Cifra label="Facturado" value={fmtMoney(r.facturado)} note={n(r.facturas)} />
        <Cifra label="Cobrado" value={fmtMoney(r.cobrado)} note={r.facturado ? `${Math.round((r.cobrado / r.facturado) * 100)} % de lo facturado` : 'Sin facturas'} />
        <Cifra label="Pendiente" value={fmtMoney(r.pendiente)} note={r.vencido ? <span className="font-medium text-bad">{fmtMoney(r.vencido)} fuera de plazo</span> : 'Nada fuera de plazo'} />
        <Cifra label="Margen" value={fmtMoney(r.margen)} tone={r.margen < 0 ? 'bad' : undefined} note={`${r.pct} % de lo facturado, tras ${fmtMoney(r.gastos)} de gastos`} />
      </div>
      <Card className="mb-5">
        <CardHeader title="Ingresos y gastos, últimos 12 meses" action={<Leyenda />} />
        <div className="px-4 pb-4"><GraficoMeses data={porMes(ds)} /></div>
      </Card>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Caja title="Cobros" action={<Ver to="/facturacion/cobros">Ver todos</Ver>}>
          <div className="mb-3 border-b pb-4"><Barras ver={fmtMoney} rows={[{ label: 'Cobrado', value: r.cobrado, color: 'var(--ok)' }, { label: 'En plazo', value: r.pendiente - r.vencido, color: '#d99a2b' }, { label: 'Vencido', value: r.vencido, color: 'var(--bad)' }]} /></div>
          <p className="mb-1 text-[13px] text-muted-foreground">{debe.length ? <><strong className="tnum font-semibold text-foreground">{euros(suma(debe, totalOf))}</strong> con IVA, en {n(debe)}</> : 'Todo cobrado.'}</p>
          <ul className="divide-y">
            {debe.slice(0, 4).map((f) => (
              <li key={f.id} className={fila}>
                <button type="button" onClick={() => setOpen(f)} className="min-w-0 flex-1 text-left"><span className="block truncate font-medium hover:text-primary">{f.client}</span><span className={vencida(f) ? 'text-[13px] font-medium text-bad' : 'text-[13px] text-muted-foreground'}>{vencida(f) ? 'Venció' : 'Vence'} el {fmtDate(f.due)}</span></button>
                <span className="tnum font-semibold">{euros(totalOf(f))}</span>
                <Button size="icon-sm" variant="outline" aria-label={`Marcar como cobrada: ${f.client}`} title="Marcar como cobrada" onClick={() => cobrar(f, true)}><Check size={15} /></Button>
              </li>
            ))}
          </ul>
        </Caja>
        <Caja title="Últimas facturas" action={<Ver to="/facturacion/facturas">Facturas</Ver>}>
          <ul className="divide-y">
            {ds.invoices.slice(0, 5).map((f) => (
              <li key={f.id}><button type="button" onClick={() => setOpen(f)} className={fila}><span className="min-w-0 flex-1"><span className="block truncate font-medium hover:text-primary">{f.client}</span><span className="tnum text-[13px] text-muted-foreground">{f.number}, {fmtDate(f.date)}</span></span><EstadoFactura f={f} /><span className="tnum w-24 text-right font-semibold">{fmtMoney(f.base)}</span></button></li>
            ))}
          </ul>
        </Caja>
        <Caja title={`Gastos, ${p.nombre.toLowerCase()}`} action={<Ver to="/facturacion/gastos">Gastos</Ver>}>
          {r.cargos.length ? <Reparto rows={porCategoria(r.cargos).slice(0, 5).map((c) => ({ label: c.category, value: c.total }))} /> : <p className="text-sm text-muted-foreground">Sin gastos en este periodo.</p>}
        </Caja>
        <Caja title="Impuestos" action={<Ver to="/facturacion/impuestos">Impuestos</Ver>}>
          <p className="mb-1 text-[13px] text-muted-foreground">Próximos plazos, con lo que lleváis hasta hoy</p>
          <ul className="divide-y">
            {pagos.map((m) => <li key={m.id} className={fila}><span className="min-w-0 flex-1"><span className="block font-medium">{m.name}</span><span className="text-[13px] text-muted-foreground">Hasta el {fmtDate(m.due)}</span></span><Badge>Modelo {m.model}</Badge><span className="tnum w-24 text-right font-semibold">{euros(m.result)}</span></li>)}
            {!pagos.length && <li className="py-2.5 text-sm text-muted-foreground">Todo presentado.</li>}
          </ul>
        </Caja>
      </div>
      {open && <FacturaDialog f={ds.invoices.find((x) => x.id === open.id)!} onClose={() => setOpen(null)} />}
      {nueva && <NuevaFactura onClose={() => setNueva(false)} />}
    </>
  )
}
