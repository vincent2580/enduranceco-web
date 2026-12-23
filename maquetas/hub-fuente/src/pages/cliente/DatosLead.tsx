import { UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar } from '@/components/shared'
import { Badge, Card, Picker } from '@/components/ui'
import { originOf, stageOf } from '@/data/leads'
import { INTERESTS, type Lead } from '@/data/trafico'
import type { Org } from '@/data/types'
import { fmtAgo, fmtDate } from '@/lib/format'
import { personOf, team } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'

const Fila = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-10 items-center justify-between gap-3 border-t py-2 text-sm">
    <dt className="shrink-0 text-[13px] text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-right break-words">{children}</dd>
  </div>
)

/** Columna izquierda de un lead: quién es, qué quiere y de dónde viene. */
export function DatosLead({ org, lead }: { org: Org; lead: Lead }) {
  const { ds, actions } = useHub()
  const t = useTrafico()
  const owner = personOf(ds, org.ownerId)!
  const piece = t.pieces.find((p) => p.id === lead.pieceId)
  return (
    <Card className="p-4">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><UserRound size={19} aria-hidden /></span>
        <div className="min-w-0">
          <h2 className="text-lg leading-tight">{org.name}</h2>
          <Badge tone="info" className="mt-1.5">{stageOf(lead) === 'ganado' ? 'Alumno' : 'Lead'}</Badge>
        </div>
      </div>
      <dl>
        <Fila label="Asesor">
          <Picker label="Asesor" value={org.ownerId} align="end" className="-mr-1 h-8 gap-1.5 border-0 px-1" onChange={(ownerId) => actions.updateRecord('org', org.id, { ownerId }, 'Asesor cambiado')} options={team(ds).map((p) => ({ value: p.id, label: p.name, hint: p.role, icon: <Avatar person={p} size={24} /> }))} trigger={<><Avatar person={owner} size={20} />{owner.name}</>} />
        </Fila>
        <Fila label="Interés"><Picker label="Infoproducto" value={lead.product ?? t.products[0].id} align="end" className="-mr-1 h-8 gap-1.5 border-0 px-1" onChange={(id) => t.setProduct(lead.id, id)} options={t.products.map((p) => ({ value: p.id, label: p.name }))} /></Fila>
        <Fila label="Teléfono"><span className="tnum">{lead.phone || 'Sin teléfono'}</span></Fila>
        <Fila label="Correo">{lead.email}</Fila>
        <Fila label="Permiso">{lead.consent ? <Badge tone="ok">Acepta ofertas</Badge> : <Badge tone="warn">Sin permiso</Badge>}</Fila>
        <Fila label="Viene de">{originOf(lead)}</Fila>
        {piece && <Fila label="Pieza">{piece.title}</Fila>}
        {!lead.manual && <Fila label="Quiere">{INTERESTS[lead.interest].label}</Fila>}
        <Fila label="Llegó">{fmtDate(lead.at)}</Fila>
        <Fila label="Contacto">{fmtAgo(org.lastContact)}</Fila>
      </dl>
    </Card>
  )
}
