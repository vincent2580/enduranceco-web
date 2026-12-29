import { Plus } from 'lucide-react'
import { useState } from 'react'
import { ListaTablero, useTablero } from '@/components/tablero'
import { Button } from '@/components/ui'
import { suma, totalOf } from '@/lib/dinero'
import { plural } from '@/lib/format'
import { useHub } from '@/state/hub'
import { FacturaDialog, NuevaFactura } from './Dialogos'
import { colsFactura } from './Facturas'
import { euros } from './piezas'

/** Las facturas de un cliente, dentro de su proyecto. */
export function FacturasDe({ orgId }: { orgId: string }) {
  const { ds } = useHub()
  const [open, setOpen] = useState<string | null>(null)
  const [nueva, setNueva] = useState(false)
  const filas = ds.invoices.filter((f) => f.orgId === orgId), debe = suma(filas.filter((f) => !f.paidOn), totalOf)
  const tb = useTablero({ id: `facturas-${orgId}`, filas, cols: colsFactura.filter((c) => !['cliente', 'servicio', 'vence', 'base', 'iva'].includes(c.id)), soloLista: true })
  const f = ds.invoices.find((x) => x.id === open)
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-soft">{plural(filas.length, 'factura')}. {debe ? <>Queda por cobrar <strong className="tnum font-semibold text-foreground">{euros(debe)}</strong>.</> : filas.length ? 'Todo cobrado.' : ''}</p>
        <Button size="sm" onClick={() => setNueva(true)}><Plus size={15} aria-hidden />Factura nueva</Button>
      </div>
      <ListaTablero tb={tb} clave={(x) => x.id} abrir={(x) => setOpen(x.id)} nada="Aún no tiene facturas" />
      {f && <FacturaDialog f={f} onClose={() => setOpen(null)} />}
      {nueva && <NuevaFactura orgId={orgId} onClose={() => setNueva(false)} />}
    </>
  )
}
