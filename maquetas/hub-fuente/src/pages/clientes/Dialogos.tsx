import { IA } from '@/nombre-asistente'
import { useState } from 'react'
import { Badge, Button, Dialog, Input, Textarea } from '@/components/ui'
import type { Contract, Deal, Org } from '@/data/types'
import { fmtMoney } from '@/lib/format'
import { orgOf } from '@/lib/selectors'
import { Campo, Select } from '@/pages/slack/campos'
import { useHub } from '@/state/hub'
import { LOST_REASONS, mailDraft, mailsOf } from './extra-data'

/** Correo preparado por el asistente. Al aprobarlo cuenta como contacto: el aviso desaparece y queda en la historia. */
export function CorreoDialog({ org, contract, onClose }: { org: Org; contract?: Contract; onClose: () => void }) {
  const { ds, me, actions } = useHub()
  const [draft] = useState(() => mailDraft(ds, org, me.name, contract))
  const [body, setBody] = useState(draft.body)
  const send = () => {
    const at = new Date().toISOString()
    actions.updateRecord('org', org.id, { lastContact: at, sentMails: [...mailsOf(org), { id: `correo-${at}`, at, byId: me.id, to: draft.to, body }] }, 'Correo enviado (simulado)')
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Correo para ${org.name}`} text={`Para: ${draft.to}. Lo ha preparado ${IA.el} con la ficha del cliente.`} className="sm:w-[min(38rem,calc(100vw-2rem))]">
      <Textarea aria-label="Texto del correo" rows={11} value={body} onChange={(e) => setBody(e.target.value)} className="leading-relaxed max-lg:text-base" />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone="warn" className="mr-auto">Envío simulado</Badge>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!body.trim()} onClick={send}>Aprobar y enviar</Button>
      </div>
    </Dialog>
  )
}

/** Pasar a "Perdido" pide el motivo. */
export function PerdidoDialog({ deal, onClose }: { deal: Deal; onClose: () => void }) {
  const { actions } = useHub()
  const [reason, setReason] = useState(LOST_REASONS[0])
  const save = () => {
    actions.updateRecord('deal', deal.id, { stage: 'perdido', lostReason: reason, updatedAt: new Date().toISOString() }, 'Negocio en «Perdido»')
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="¿Por qué se ha perdido?" text={`${deal.title}, ${fmtMoney(deal.value)}`}>
      <Campo label="Motivo"><Select value={reason} onChange={setReason} options={LOST_REASONS.map((r) => ({ value: r, label: r }))} /></Campo>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button onClick={save}>Pasar a Perdido</Button>
      </div>
    </Dialog>
  )
}

/** Editar importe, siguiente paso y fecha de un negocio. */
export function NegocioDialog({ deal, onClose }: { deal: Deal; onClose: () => void }) {
  const { ds, actions } = useHub()
  const [value, setValue] = useState(String(deal.value))
  const [nextStep, setNextStep] = useState(deal.nextStep)
  const [closeDate, setCloseDate] = useState(deal.closeDate)
  const ok = Number(value) > 0 && nextStep.trim() && closeDate
  const save = () => {
    actions.updateRecord('deal', deal.id, { value: Number(value), nextStep: nextStep.trim(), closeDate, updatedAt: new Date().toISOString() }, 'Negocio actualizado')
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={deal.title} text={orgOf(ds, deal.orgId)?.name}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Importe (euros)"><Input type="number" min={0} step={100} value={value} onChange={(e) => setValue(e.target.value)} className="tnum" /></Campo>
        <Campo label="Fecha de cierre"><Input type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} /></Campo>
        <Campo label="Siguiente paso" className="sm:col-span-2"><Input value={nextStep} onChange={(e) => setNextStep(e.target.value)} /></Campo>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!ok} onClick={save}>Guardar</Button>
      </div>
    </Dialog>
  )
}
