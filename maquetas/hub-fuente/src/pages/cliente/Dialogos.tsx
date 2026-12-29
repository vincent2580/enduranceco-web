import { useState } from 'react'
import { Button, Dialog, Input, Textarea } from '@/components/ui'
import { extra } from '@/data/ficha'
import { SERVICIOS } from '@/data/servicios'
import type { Contact, Deal, Org, Servicio } from '@/data/types'
import { toDay } from '@/data/build'
import { fmtMoney } from '@/lib/format'
import { useHub } from '@/state/hub'
import { LOST_REASONS } from '../clientes/extra-data'
import { Campo, Select } from '../slack/campos'

/** Servicio nuevo para el mismo cliente, o cambiar uno que ya está. Empieza en «Nuevo» y tiene sus propias fases. */
export function ServicioDialog({ org, deal, onSave, onClose }: { org: Org; deal?: Deal; onSave: (p: Partial<Deal>) => void; onClose: () => void }) {
  const { me } = useHub()
  const [title, setTitle] = useState(deal?.title ?? '')
  const [service, setService] = useState<Servicio>(deal?.service ?? 'taller')
  const [value, setValue] = useState(deal ? String(deal.value) : '')
  const [nextStep, setNextStep] = useState(deal?.nextStep ?? '')
  const [closeDate, setCloseDate] = useState(deal?.closeDate ?? toDay(new Date(Date.now() + 30 * 86400000)))
  /** Lo que pide un lead al llegar se cambia en sus datos: de eso, aquí solo el siguiente paso. */
  const { lead } = extra(org), soloPaso = !!lead && deal?.id === `d-${lead.id}`
  const ok = nextStep.trim() && (soloPaso || (title.trim() && Number(value) > 0 && closeDate))
  const save = () => {
    onSave(soloPaso ? { nextStep: nextStep.trim() } : { title: title.trim(), service, value: Number(value), nextStep: nextStep.trim(), closeDate, ...(deal ? {} : { ownerId: me.id }) })
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={soloPaso ? 'Siguiente paso' : deal ? 'Editar la oportunidad' : `Oportunidad nueva para ${org.name}`} text={deal ? org.name : 'Empieza en «Nuevo» y pasa por sus propias fases, aparte de las demás.'}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {!soloPaso && <><Campo label="Oportunidad" className="sm:col-span-2"><Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Taller para el equipo de ventas" /></Campo>
        <Campo label="Servicio" className="sm:col-span-2"><Select value={service} onChange={setService} options={SERVICIOS.map((s) => ({ value: s.id, label: s.label }))} /></Campo>
        <Campo label="Importe (euros)"><Input type="number" min={0} step={100} value={value} onChange={(e) => setValue(e.target.value)} className="tnum" /></Campo>
        <Campo label="Fecha de cierre"><Input type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} /></Campo></>}
        <Campo label="Siguiente paso" className="sm:col-span-2"><Input value={nextStep} onChange={(e) => setNextStep(e.target.value)} placeholder="Llamar para ver fechas" /></Campo>
      </div>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!ok} onClick={save}>{deal ? 'Guardar' : 'Añadir oportunidad'}</Button></div>
    </Dialog>
  )
}

/** Pasar un servicio a «Perdido» pide el motivo. */
export function PerdidoServicio({ deal, onSave, onClose }: { deal: Deal; onSave: (reason: string) => void; onClose: () => void }) {
  const [reason, setReason] = useState(LOST_REASONS[0])
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="¿Por qué se ha perdido?" text={deal.value ? `${deal.title}, ${fmtMoney(deal.value)}` : deal.title}>
      <Campo label="Motivo"><Select value={reason} onChange={setReason} options={LOST_REASONS.map((r) => ({ value: r, label: r }))} /></Campo>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button onClick={() => { onSave(reason); onClose() }}>Pasar a Perdido</Button></div>
    </Dialog>
  )
}

/** Apuntar una llamada: cuenta como contacto y queda en la actividad. */
export function LlamadaDialog({ org, person, onClose, onSaved }: { org: Org; person: Contact; onClose: () => void; onSaved?: () => void }) {
  const { me, actions } = useHub()
  const [text, setText] = useState('')
  const save = () => {
    const at = new Date().toISOString()
    actions.updateRecord('org', org.id, { lastContact: at, fichaCalls: [...(extra(org).fichaCalls ?? []), { id: `llamada-${at}`, at, byId: me.id, title: `Llamada con ${person.name}`, text: text.trim() }] }, 'Llamada apuntada')
    onSaved?.()
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Llamada con ${person.name}`} text="La maqueta no llama de verdad. Apunta en qué habéis quedado.">
      <Textarea aria-label="Resumen de la llamada" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Quiere empezar en enero. Le mando las fechas mañana." className="max-lg:text-base" />
      <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!text.trim()} onClick={save}>Guardar llamada</Button></div>
    </Dialog>
  )
}

/** Otra persona de la misma organización, con su propio chat. */
export function PersonaDialog({ org, onAdded, onClose }: { org: Org; onAdded: (id: string) => void; onClose: () => void }) {
  const { actions } = useHub()
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [email, setEmail] = useState('')
  const save = () => {
    const id = `${org.id}-${Date.now().toString(36)}`
    const c: Contact = { id, orgId: org.id, name: name.trim(), role: role.trim(), email: email.trim() || 'sin correo', source: { kind: 'manual', label: 'añadida en la ficha' } }
    actions.updateRecord('org', org.id, { fichaPeople: [...(extra(org).fichaPeople ?? []), c] }, 'Persona añadida')
    onAdded(id)
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Persona nueva en ${org.name}`} text="Tendrá su propio chat. Es una demo: no uses datos reales.">
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo label="Nombre"><Input value={name} onChange={(e) => setName(e.target.value)} /></Campo>
        <Campo label="Cargo"><Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Compras" /></Campo>
        <Campo label="Correo (opcional)" className="sm:col-span-2"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
      </div>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!name.trim() || !role.trim()} onClick={save}>Añadir</Button></div>
    </Dialog>
  )
}
