import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Dialog, Input } from '@/components/ui'
import { wd } from '@/data/build'
import { SERVICIOS, servicio } from '@/data/servicios'
import type { Deal, Org, Servicio } from '@/data/types'
import { ownersOf } from '@/lib/selectors'
import { Campo, Select } from '@/pages/slack/campos'
import { useConvertir } from '@/state/convertir'
import { Responsables } from './responsables'

/** Convertir un lead en cliente (o ganar otra oportunidad de un cliente): crea el proyecto y lo abre. */
export function ConvertirDialog({ org, deal, yaCliente, onDone, onClose }: { org: Org; deal?: Deal; yaCliente?: boolean; onDone?: () => void; onClose: () => void }) {
  const convertir = useConvertir()
  const go = useNavigate()
  const [service, setService] = useState<Servicio>(deal?.service ?? 'taller')
  const [name, setName] = useState(deal?.title ?? servicio(service))
  const [value, setValue] = useState(deal?.value ? String(deal.value) : '')
  const [start, setStart] = useState(wd(5))
  const [ownerIds, setOwners] = useState(ownersOf(deal?.ownerIds ? deal : org))
  const save = () => {
    const id = convertir(org, deal, { name: name.trim(), service, value: Number(value) || 0, ownerIds, start })
    onDone?.()
    onClose()
    go(`/proyectos/${id}`)
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={yaCliente ? `Proyecto nuevo para ${org.name}` : `Convertir a ${org.name} en cliente`} text={yaCliente ? 'La oportunidad queda ganada y se crea su proyecto.' : 'Sale de «Leads» y pasa a «Clientes y proyectos», con su proyecto creado.'}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Servicio"><Select value={service} onChange={(s) => { if (!name.trim() || name === servicio(service)) setName(servicio(s)); setService(s) }} options={SERVICIOS.map((s) => ({ value: s.id, label: s.label }))} /></Campo>
        <Campo label="Importe sin IVA (euros)"><Input type="number" min={0} step={10} value={value} onChange={(e) => setValue(e.target.value)} className="tnum" /></Campo>
        <Campo label="Nombre del proyecto" className="sm:col-span-2"><Input value={name} onChange={(e) => setName(e.target.value)} /></Campo>
        <Campo label="Primera reunión"><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Campo>
        <div><span className="mb-1 block text-[13px] font-medium text-soft">Responsables</span><Responsables ids={ownerIds} onChange={setOwners} de={org.name} align="start" className="h-10 w-full border border-input bg-card px-2.5 [&>svg]:ml-auto" /></div>
      </div>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!name.trim() || !start} onClick={save}>{yaCliente ? 'Crear proyecto' : 'Convertir en cliente'}</Button></div>
    </Dialog>
  )
}
