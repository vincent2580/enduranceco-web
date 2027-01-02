import { UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Responsables } from '@/components/responsables'
import { Badge, Card, Picker } from '@/components/ui'
import { originOf } from '@/data/leads'
import { INTERESTS, type Lead } from '@/data/trafico'
import type { Org } from '@/data/types'
import { fmtAgo, fmtDate } from '@/lib/format'
import { ownersOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'

const Fila = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-10 flex-1 items-center justify-between gap-3 border-t py-2 text-sm">
    <dt className="shrink-0 text-[13px] text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-right break-words">{children}</dd>
  </div>
)

/** Columna izquierda de un lead: quién es, qué quiere y de dónde viene. */
export function DatosLead({ org, lead }: { org: Org; lead: Lead }) {
  const { actions } = useHub()
  const t = useTrafico()
  const piece = t.pieces.find((p) => p.id === lead.pieceId)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
    {/* Un rectángulo áureo, como el del cliente. */}
    <Card className="p-4 xl:flex xl:aspect-[1/1.618] xl:flex-col">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><UserRound size={19} aria-hidden /></span>
        <div className="min-w-0">
          <h2 className="text-lg leading-tight">{org.name}</h2>
          <Badge tone="info" className="mt-1.5">{'Lead'}</Badge>
        </div>
      </div>
      <dl className="flex flex-1 flex-col">
        <Fila label="Responsable"><Responsables ids={ownersOf(org)} de={org.name} className="-mr-1.5 max-w-[calc(100%+0.375rem)]" onChange={(ids) => actions.updateRecord('org', org.id, { ownerId: ids[0], ownerIds: ids }, ids.length > 1 ? 'Responsables cambiados' : 'Responsable cambiado')} /></Fila>
        <Fila label="Servicio"><Picker label="Servicio" value={lead.product} align="end" className="-mr-1 h-8 gap-1.5 border-0 px-1" onChange={(id) => t.setProduct(lead.id, id)} options={t.products.map((p) => ({ value: p.id, label: p.name }))} /></Fila>
        <Fila label="Teléfono"><span className="tnum">{lead.phone || 'Sin teléfono'}</span></Fila>
        <Fila label="Correo">{lead.email}</Fila>
        <Fila label="Permiso">{lead.consent ? <Badge tone="ok">Acepta ofertas</Badge> : <Badge tone="warn">Sin permiso</Badge>}</Fila>
        <Fila label="Contacto">{fmtAgo(org.lastContact)}</Fila>
      </dl>
    </Card>
    <Card className="p-4">
      <h3 className="mb-2 font-sans text-[13px] font-normal tracking-normal text-muted-foreground">De dónde viene</h3>
      <dl>
        <Fila label="Viene de">{originOf(lead)}</Fila>
        {piece && <Fila label="Pieza">{piece.title}</Fila>}
        {!lead.manual && <Fila label="Formulario">{lead.formName ?? 'Ebook'}</Fila>}
        {!lead.manual && <Fila label={lead.answers?.length ? 'Contestó' : 'Quiere'}>{lead.answers?.length ? lead.answers.join(', ') : INTERESTS[lead.interest].label}</Fila>}
        {lead.paid && <Fila label="Llegó por">Un anuncio</Fila>}
        <Fila label="Llegó">{fmtDate(lead.at)}</Fila>
      </dl>
    </Card>
    </div>
  )
}
