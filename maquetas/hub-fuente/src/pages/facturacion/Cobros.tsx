import { Check, Mail } from 'lucide-react'
import { useState } from 'react'
import { BarraPeriodo, usePeriodo } from '@/components/periodo'
import { BarraTablero, type Col, ListaTablero, useTablero } from '@/components/tablero'
import { Button } from '@/components/ui'
import type { Invoice } from '@/data/types'
import { estadoDe, retraso, suma, totalOf, vencida } from '@/lib/dinero'
import { fmtDate, plural } from '@/lib/format'
import { useHub } from '@/state/hub'
import { FacturaDialog, useCobrar } from './Dialogos'
import { Cabecera, Cifra, EstadoFactura, euros } from './piezas'

type Vista = 'pendientes' | 'cobrados'

/** Lo que falta por cobrar y lo que ya ha entrado. Los importes, con IVA: es lo que llega al banco. */
export function Cobros() {
  const { ds } = useHub()
  const p = usePeriodo('año')
  const [vista, setVista] = useState<Vista>('pendientes')
  // Lo pendiente se mira por la fecha en que vence; lo cobrado, por el día en que entró.
  const pendientes = ds.invoices.filter((f) => !f.paidOn && (p.tramo === 'todo' || p.dentro(f.due) || (p.tramo === 'año' && p.dentro(f.date)))), cobrados = ds.invoices.filter((f) => p.dentro(f.paidOn))
  const tarde = pendientes.filter(vencida)
  const pend = vista === 'pendientes'
  return (
    <>
      <Cabecera title="Cobros" text="Lo que falta por cobrar y lo que ya ha entrado. Importes con IVA." />
      <BarraPeriodo p={p} tramos={['dia', 'mes', 'trimestre', 'año', 'todo']} className="mb-4" />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Cifra label="Pendiente" value={euros(suma(pendientes, totalOf))} note={plural(pendientes.length, 'factura')} active={pend} onClick={() => setVista('pendientes')} />
        <Cifra label="Cobrado" value={euros(suma(cobrados, totalOf))} note={plural(cobrados.length, 'factura')} active={!pend} onClick={() => setVista('cobrados')} />
        <Cifra label="Fuera de plazo" value={euros(suma(tarde, totalOf))} tone={tarde.length ? 'bad' : undefined} note={tarde.length ? `${plural(tarde.length, 'factura')}, la más antigua hace ${plural(Math.max(...tarde.map(retraso)), 'día')}` : 'Nadie va con retraso'} />
      </div>
      <Lista key={vista} pend={pend} rows={pend ? [...pendientes].sort((a, b) => a.due.localeCompare(b.due)) : [...cobrados].sort((a, b) => b.paidOn!.localeCompare(a.paidOn!))} />
    </>
  )
}

/** Cada vista es su propia lista, con sus filtros. */
function Lista({ pend, rows }: { pend: boolean; rows: Invoice[] }) {
  const { ds } = useHub()
  const { cobrar, recordar } = useCobrar()
  const [open, setOpen] = useState<string | null>(null)
  const cols: Col<Invoice>[] = [
    { id: 'cliente', label: 'Cliente', tipo: 'lista', valor: (f) => f.client, ver: (f) => <span className="font-medium">{f.client}</span> },
    { id: 'factura', label: 'Factura', tipo: 'texto', valor: (f) => f.number, ver: (f) => <span className="tnum">{f.number}</span> },
    { id: 'concepto', label: 'Concepto', tipo: 'texto', valor: (f) => f.concept },
    ...(pend ? [
      { id: 'vence', label: 'Vence', tipo: 'fecha', valor: (f) => f.due, ver: (f) => fmtDate(f.due) },
      { id: 'estado', label: 'Estado', tipo: 'lista', valor: estadoDe, orden: ['Vencida', 'Pendiente'], ver: (f) => <EstadoFactura f={f} /> },
    ] satisfies Col<Invoice>[] : [
      { id: 'cobrada', label: 'Cobrada', tipo: 'fecha', valor: (f) => f.paidOn, ver: (f) => fmtDate(f.paidOn!) },
    ] satisfies Col<Invoice>[]),
    { id: 'importe', label: 'Importe', tipo: 'num', unidad: '€', valor: totalOf, ver: (f) => <b className="font-semibold">{euros(totalOf(f))}</b>, suma: euros },
    ...(pend ? [{ id: 'accion', label: 'Acciones', tipo: 'num', acciones: true, valor: retraso, ver: (f) => <span className="inline-flex gap-1.5">{vencida(f) && <Button size="sm" variant="ghost" onClick={() => recordar(f)}><Mail size={14} aria-hidden />Recordar</Button>}<Button size="sm" variant="outline" onClick={() => cobrar(f, true)}><Check size={14} aria-hidden />Cobrada</Button></span> } satisfies Col<Invoice>] : []),
  ]
  const tb = useTablero({ id: pend ? 'cobros-pendientes' : 'cobros-cobrados', filas: rows, cols, soloLista: true })
  const f = ds.invoices.find((x) => x.id === open)
  return (
    <>
      <BarraTablero tb={tb} />
      <ListaTablero tb={tb} clave={(x) => x.id} abrir={(x) => setOpen(x.id)} nada={pend ? 'Nada pendiente en este periodo' : 'Ningún cobro en este periodo'} />
      {f && <FacturaDialog f={f} onClose={() => setOpen(null)} />}
    </>
  )
}
