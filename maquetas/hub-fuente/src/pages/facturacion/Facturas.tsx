import { Plus } from 'lucide-react'
import { useState } from 'react'
import { BarraPeriodo, usePeriodo } from '@/components/periodo'
import { ServicioChip } from '@/components/servicio'
import { BarraTablero, type Col, ListaTablero, useTablero } from '@/components/tablero'
import { Button } from '@/components/ui'
import { SERVICIOS, servicio } from '@/data/servicios'
import type { Invoice } from '@/data/types'
import { estadoDe, suma, totalOf } from '@/lib/dinero'
import { fmtDate, fmtMoney, plural } from '@/lib/format'
import { useHub } from '@/state/hub'
import { FacturaDialog, NuevaFactura } from './Dialogos'
import { Cabecera, EstadoFactura, euros } from './piezas'

export const colsFactura: Col<Invoice>[] = [
  { id: 'numero', label: 'Factura', tipo: 'texto', valor: (f) => f.number, ver: (f) => <span className="tnum font-medium">{f.number}</span> },
  { id: 'cliente', label: 'Cliente', tipo: 'lista', valor: (f) => f.client, ver: (f) => <span className="font-medium">{f.client}</span> },
  { id: 'servicio', label: 'Servicio', tipo: 'lista', valor: (f) => servicio(f.service), orden: SERVICIOS.map((s) => s.label), ver: (f) => <ServicioChip id={f.service} /> },
  { id: 'fecha', label: 'Emitida', tipo: 'fecha', valor: (f) => f.date, ver: (f) => fmtDate(f.date) },
  { id: 'vence', label: 'Vence', tipo: 'fecha', valor: (f) => f.due, ver: (f) => fmtDate(f.due) },
  { id: 'estado', label: 'Estado', tipo: 'lista', valor: estadoDe, orden: ['Vencida', 'Pendiente', 'Cobrada'], ver: (f) => <EstadoFactura f={f} /> },
  { id: 'base', label: 'Base', tipo: 'num', unidad: '€', valor: (f) => f.base, ver: (f) => euros(f.base), suma: euros },
  { id: 'iva', label: 'IVA', tipo: 'num', unidad: '€', valor: (f) => f.vat, ver: (f) => euros(f.vat), suma: euros },
  { id: 'total', label: 'Total', tipo: 'num', unidad: '€', valor: totalOf, ver: (f) => <b className="font-semibold">{euros(totalOf(f))}</b>, suma: euros },
]

export function Facturas() {
  const { ds } = useHub()
  const p = usePeriodo('mes')
  const [open, setOpen] = useState<string | null>(null)
  const [nueva, setNueva] = useState(false)
  const filas = ds.invoices.filter((f) => p.dentro(f.date))
  const tb = useTablero({ id: 'facturas', filas, cols: colsFactura, soloLista: true })
  const f = ds.invoices.find((x) => x.id === open)
  return (
    <>
      <Cabecera title="Facturas" text={`${p.nombre}: ${plural(filas.length, 'factura')} por ${fmtMoney(suma(filas, (x) => x.base))} sin IVA.`} actions={<Button onClick={() => setNueva(true)}><Plus size={16} aria-hidden />Factura nueva</Button>} />
      <BarraPeriodo p={p} tramos={['dia', 'mes', 'trimestre', 'año', 'todo']} className="mb-4" />
      <BarraTablero tb={tb} />
      <ListaTablero tb={tb} clave={(x) => x.id} abrir={(x) => setOpen(x.id)} nada="Ninguna factura en este periodo" />
      {f && <FacturaDialog f={f} onClose={() => setOpen(null)} />}
      {nueva && <NuevaFactura onClose={() => setNueva(false)} />}
    </>
  )
}
