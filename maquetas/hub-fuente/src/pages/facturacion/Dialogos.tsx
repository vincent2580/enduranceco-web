import { Check, Mail, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Dialog, Input } from '@/components/ui'
import { TODAY, toDay } from '@/data/build'
import { IVA, masDias, PLAZO } from '@/data/facturacion'
import { servicio } from '@/data/servicios'
import type { Expense, ExpenseCategory, Invoice, Servicio } from '@/data/types'
import { totalOf } from '@/lib/dinero'
import { fmtDate } from '@/lib/format'
import { orgOf } from '@/lib/selectors'
import { Campo, Select } from '@/pages/slack/campos'
import { toast } from '@/components/toast'
import { useHub } from '@/state/hub'
import { EstadoFactura, euros } from './piezas'

const HOY = toDay(TODAY)
const cent = (n: number) => Math.round(n * 100) / 100

export function useCobrar() {
  const { actions } = useHub()
  return {
    cobrar: (f: Invoice, on: boolean) => actions.apply((o) => ({ paid: { ...o.paid, [f.id]: on ? HOY : null } }), { text: on ? 'Factura cobrada' : 'Factura pendiente otra vez', detail: `${f.number}, ${f.client}, ${euros(totalOf(f))}` }, on ? { kind: 'cliente', text: `Cobrada la factura ${f.number}`, orgId: f.orgId ?? undefined } : undefined),
    recordar: (f: Invoice) => toast('Recordatorio enviado (simulado)', { detail: `${f.client}, factura ${f.number}.` }),
  }
}

export function FacturaDialog({ f, onClose }: { f: Invoice; onClose: () => void }) {
  const { skin } = useHub()
  const { cobrar, recordar } = useCobrar()
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Factura ${f.number}`} text={`${skin.company} a ${f.client}`}>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3 [&_dt]:text-[13px] [&_dt]:text-muted-foreground">
        <div><dt>Emitida</dt><dd className="font-medium">{fmtDate(f.date)}</dd></div>
        <div><dt>Vence</dt><dd className="font-medium">{fmtDate(f.due)}</dd></div>
        <div><dt>Estado</dt><dd><EstadoFactura f={f} /></dd></div>
      </dl>
      <table className="tnum mt-4 w-full border-t text-sm [&_td]:py-2 [&_td:last-child]:text-right">
        <tbody>
          <tr className="border-b"><td>{f.concept}<span className="block text-[13px] text-muted-foreground">{servicio(f.service)}</span></td><td>{euros(f.base)}</td></tr>
          <tr><td className="text-muted-foreground">Base</td><td>{euros(f.base)}</td></tr>
          <tr><td className="text-muted-foreground">IVA 21 %</td><td>{euros(f.vat)}</td></tr>
          <tr className="border-t font-semibold"><td>Total</td><td className="text-base">{euros(totalOf(f))}</td></tr>
        </tbody>
      </table>
      {f.paidOn && <p className="mt-2 text-[13px] text-muted-foreground">Cobrada el {fmtDate(f.paidOn)}.</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {f.paidOn ? <Button variant="outline" onClick={() => { cobrar(f, false); onClose() }}><Undo2 size={15} aria-hidden />Marcar como pendiente</Button> : (
          <>
            <Button variant="outline" onClick={() => recordar(f)}><Mail size={15} aria-hidden />Recordar</Button>
            <Button onClick={() => { cobrar(f, true); onClose() }}><Check size={15} aria-hidden />Marcar como cobrada</Button>
          </>
        )}
      </div>
    </Dialog>
  )
}

/** Factura nueva para un cliente. Si es de su proyecto, suma en lo facturado del contrato. */
export function NuevaFactura({ onClose, orgId }: { onClose: () => void; orgId?: string }) {
  const { ds, actions } = useHub()
  const clientes = ds.orgs.filter((o) => ds.projects.some((p) => p.orgId === o.id))
  const [org, setOrg] = useState(orgId ?? clientes[0].id)
  const own = ds.projects.filter((p) => p.orgId === org)
  const [pid, setPid] = useState(own[0].id)
  const p = own.find((x) => x.id === pid) ?? own[0]
  const [concept, setConcept] = useState('')
  const [base, setBase] = useState('')
  const [date, setDate] = useState(HOY)
  const n = Number(base)
  const save = () => {
    const y = date.slice(0, 4), number = `${y}-${String(Math.max(0, ...ds.invoices.filter((f) => f.number.startsWith(y)).map((f) => Number(f.number.slice(5)))) + 1).padStart(3, '0')}`
    const f: Invoice = { id: `f-${number}`, number, orgId: org, client: orgOf(ds, org)!.name, projectId: p.id, contractId: ds.contracts.find((c) => c.projectId === p.id)?.id, service: p.service as Servicio, concept: concept.trim() || p.name, date, due: masDias(date, PLAZO), base: n, vat: cent(n * IVA), paidOn: null }
    actions.apply((o) => ({ invoices: [f, ...(o.invoices ?? [])] }), { text: `Factura ${number} creada`, detail: `${f.client}, ${euros(totalOf(f))}` }, { kind: 'entrega', text: `Creó la factura ${number}`, orgId: org, projectId: p.id })
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Factura nueva" text="Es una demo: no se envía a nadie.">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Cliente"><Select value={org} onChange={(id) => { setOrg(id); setPid(ds.projects.find((x) => x.orgId === id)!.id) }} options={clientes.map((o) => ({ value: o.id, label: o.name }))} /></Campo>
        <Campo label="Proyecto"><Select value={p.id} onChange={setPid} options={own.map((x) => ({ value: x.id, label: x.name }))} /></Campo>
        <Campo label="Concepto" className="sm:col-span-2"><Input value={concept} onChange={(e) => setConcept(e.target.value)} placeholder={p.name} /></Campo>
        <Campo label="Importe sin IVA (euros)"><Input autoFocus type="number" min={0} step={10} value={base} onChange={(e) => setBase(e.target.value)} className="tnum" /></Campo>
        <Campo label="Fecha"><Input type="date" value={date} max={HOY} onChange={(e) => setDate(e.target.value)} /></Campo>
      </div>
      <div className="mt-5 flex items-center justify-end gap-2">
        <span className="tnum mr-auto text-sm text-soft">Total con IVA: <strong className="font-semibold text-foreground">{euros(cent(n * (1 + IVA)) || 0)}</strong></span>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!(n > 0) || !date || date > HOY} onClick={save}>Crear factura</Button>
      </div>
    </Dialog>
  )
}

const CATEGORIAS: ExpenseCategory[] = ['Material', 'Viajes', 'Publicidad', 'Programas', 'Gestoría', 'Alquiler', 'Nóminas', 'Seguridad Social']
export function NuevoGasto({ onClose }: { onClose: () => void }) {
  const { actions } = useHub()
  const [f, setF] = useState({ concept: '', provider: '', base: '', date: HOY, iva: '0.21' })
  const [category, setCategory] = useState<ExpenseCategory>('Material')
  const n = Number(f.base)
  const save = () => {
    const g: Expense = { id: `g-${Date.now().toString(36)}`, date: f.date, concept: f.concept.trim(), provider: f.provider.trim() || 'Sin proveedor', category, base: n, vat: cent(n * Number(f.iva)), withheld: 0 }
    actions.apply((o) => ({ expenses: [g, ...(o.expenses ?? [])] }), { text: 'Gasto apuntado', detail: `${g.concept}, ${euros(g.base)}` })
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Gasto nuevo">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Concepto" className="sm:col-span-2"><Input autoFocus value={f.concept} onChange={(e) => setF({ ...f, concept: e.target.value })} placeholder="Impresión de hojas para el taller" /></Campo>
        <Campo label="Tipo"><Select value={category} onChange={setCategory} options={CATEGORIAS.map((c) => ({ value: c, label: c }))} /></Campo>
        <Campo label="Proveedor"><Input value={f.provider} onChange={(e) => setF({ ...f, provider: e.target.value })} /></Campo>
        <Campo label="Importe sin IVA (euros)"><Input type="number" min={0} value={f.base} onChange={(e) => setF({ ...f, base: e.target.value })} className="tnum" /></Campo>
        <Campo label="IVA"><Select value={f.iva} onChange={(iva) => setF({ ...f, iva })} options={[{ value: '0.21', label: '21 %' }, { value: '0.1', label: '10 %' }, { value: '0.04', label: '4 %' }, { value: '0', label: 'Sin IVA' }]} /></Campo>
        <Campo label="Fecha"><Input type="date" max={HOY} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Campo>
      </div>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!f.concept.trim() || !(n > 0) || !f.date || f.date > HOY} onClick={save}>Apuntar gasto</Button></div>
    </Dialog>
  )
}
