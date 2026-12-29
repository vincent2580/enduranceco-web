import { Plus } from 'lucide-react'
import { useState } from 'react'
import { BarraPeriodo, usePeriodo } from '@/components/periodo'
import { BarraTablero, type Col, ListaTablero, useTablero } from '@/components/tablero'
import { Button } from '@/components/ui'
import type { Expense } from '@/data/types'
import { porCategoria, suma } from '@/lib/dinero'
import { fmtDate, fmtMoney, plural } from '@/lib/format'
import { useHub } from '@/state/hub'
import { NuevoGasto } from './Dialogos'
import { Cabecera, Caja, euros, Reparto } from './piezas'

export function Gastos() {
  const { ds } = useHub()
  const p = usePeriodo('mes')
  const [nuevo, setNuevo] = useState(false)
  const filas = ds.expenses.filter((g) => p.dentro(g.date))
  const cols: Col<Expense>[] = [
    { id: 'concepto', label: 'Concepto', tipo: 'texto', valor: (g) => g.concept, ver: (g) => <span className="font-medium">{g.concept}</span> },
    { id: 'tipo', label: 'Tipo', tipo: 'lista', valor: (g) => g.category },
    { id: 'proveedor', label: 'Proveedor', tipo: 'lista', valor: (g) => g.provider },
    { id: 'fecha', label: 'Fecha', tipo: 'fecha', valor: (g) => g.date, ver: (g) => fmtDate(g.date) },
    { id: 'base', label: 'Importe', tipo: 'num', unidad: '€', valor: (g) => g.base, ver: (g) => <b className="font-semibold">{euros(g.base)}</b>, suma: euros },
    { id: 'iva', label: 'IVA', tipo: 'num', unidad: '€', valor: (g) => g.vat, ver: (g) => euros(g.vat), suma: euros },
  ]
  const tb = useTablero({ id: 'gastos', filas, cols, soloLista: true })
  return (
    <>
      <Cabecera title="Gastos" text={`${p.nombre}: ${fmtMoney(suma(filas, (g) => g.base))} sin IVA, en ${plural(filas.length, 'gasto')}.`} actions={<Button onClick={() => setNuevo(true)}><Plus size={16} aria-hidden />Gasto nuevo</Button>} />
      <BarraPeriodo p={p} tramos={['dia', 'mes', 'trimestre', 'año', 'todo']} className="mb-4" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_19rem] xl:items-start">
        <div className="min-w-0"><BarraTablero tb={tb} /><ListaTablero tb={tb} clave={(g) => g.id} nada="Ningún gasto en este periodo" /></div>
        <Caja title="En qué se va">{filas.length ? <Reparto rows={porCategoria(filas).map((c) => ({ label: c.category, value: c.total }))} /> : <p className="text-sm text-muted-foreground">Sin gastos en este periodo.</p>}</Caja>
      </div>
      {nuevo && <NuevoGasto onClose={() => setNuevo(false)} />}
    </>
  )
}
