import { Building2, ChevronDown, Eye, EyeOff, Plus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Responsables } from '@/components/responsables'
import { HealthBadge, ProjectLink, SourceChip } from '@/components/shared'
import { Badge, Button, Card } from '@/components/ui'
import { cifOf, extra } from '@/data/ficha'
import type { Contact, Org } from '@/data/types'
import { fmtAgo, fmtMoney, plural } from '@/lib/format'
import { ownersOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { isClosed, ORG_KIND, openDeals, total } from '../clientes/extra-data'
import { Inicial } from './Inicial'

const Fila = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-10 items-center justify-between gap-3 border-t py-2 text-sm">
    <dt className="shrink-0 text-[13px] text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-right">{children}</dd>
  </div>
)

/** Columna izquierda: quién es el cliente y con quién se habla. */
export function Datos({ org, people, personId, waiting, onPick, onAdd }: { org: Org; people: Contact[]; personId: string; waiting: Set<string>; onPick: (id: string) => void; onAdd: () => void }) {
  const { ds, actions } = useHub()
  const [cif, setCif] = useState(false)
  const [all, setAll] = useState(false)
  const code = cifOf(ds, org)
  const open = [...openDeals(ds, org.id), ...(extra(org).fichaDeals ?? []).filter((d) => !isClosed(d))]
  const projects = ds.projects.filter((p) => p.orgId === org.id)
  return (
    <Card className="p-4">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><Building2 size={19} aria-hidden /></span>
        <div className="min-w-0">
          <h2 className="text-lg leading-tight">{org.name}</h2>
          <Badge tone={ORG_KIND[org.kind].tone} className="mt-1.5">{ORG_KIND[org.kind].label}</Badge>
        </div>
      </div>
      <dl>
        <Fila label="Responsable"><Responsables ids={ownersOf(projects.find((p) => p.status !== 'terminado') ?? projects[0] ?? org)} de={org.name} className="-mr-1.5" onChange={(ids) => actions.assign([['org', org.id], ...ds.projects.filter((p) => p.orgId === org.id).map((p): ['project', string] => ['project', p.id]), ...ds.deals.filter((d) => d.orgId === org.id && !isClosed(d)).map((d): ['deal', string] => ['deal', d.id])], ids)} /></Fila>
        <Fila label="CIF"><span className="tnum inline-flex items-center gap-1">{cif ? code : `•••••${code.slice(-3)}`}<Button variant="ghost" size="icon-sm" className="-mr-2" aria-label={cif ? 'Ocultar el CIF' : 'Ver el CIF'} onClick={() => setCif(!cif)}>{cif ? <EyeOff size={15} /> : <Eye size={15} />}</Button></span></Fila>
        <Fila label="Sector">{org.sector}</Fila>
        <Fila label="Ciudad">{org.city}</Fila>
        <Fila label="Contacto">{fmtAgo(org.lastContact)}</Fila>
        <Fila label="En curso">{open.length ? <>{plural(open.length, 'oportunidad', 'oportunidades')}, <span className="whitespace-nowrap">{fmtMoney(total(open))}</span></> : 'Nada abierto'}</Fila>
      </dl>
      {all && (
        <div className="space-y-3 border-t pt-3 text-sm">
          <p className="text-soft">{org.about}</p>
          <dl className="space-y-3">{org.facts.map((f) => <div key={f.label}><dt className="text-[13px] text-muted-foreground">{f.label}</dt><dd className="mb-1 font-medium">{f.value}</dd><dd><SourceChip source={f.source} /></dd></div>)}</dl>
          {projects.length > 0 && <div><p className="mb-1.5 text-[13px] text-muted-foreground">Proyectos</p><ul className="space-y-2">{projects.map((p) => <li key={p.id} className="flex flex-wrap items-center gap-2"><ProjectLink id={p.id} className="font-medium" /><HealthBadge health={p.health} /></li>)}</ul></div>}
        </div>
      )}
      <Button variant="outline" size="sm" className="mt-3 w-full" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Ver menos' : 'Ver todos los datos'}<ChevronDown size={14} className={cn('transition-transform', all && 'rotate-180')} aria-hidden /></Button>

      <div className="mt-4 border-t pt-3">
        <div className="mb-2 flex items-center justify-between"><h3 className="font-sans text-[13px] font-normal tracking-normal text-muted-foreground">Personas</h3><Button variant="ghost" size="icon-sm" className="-mr-2" aria-label="Añadir persona" title="Añadir persona" onClick={onAdd}><Plus size={16} /></Button></div>
        <ul className="grid gap-1">
          {people.map((p) => (
            <li key={p.id}>
              <button type="button" aria-pressed={p.id === personId} onClick={() => onPick(p.id)} className={cn('flex w-full items-center gap-2.5 rounded-lg border px-2 py-2 text-left', p.id === personId ? 'border-primary bg-primary-soft' : 'border-transparent hover:bg-muted')}>
                <Inicial name={p.name} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span><span className="block truncate text-[13px] text-muted-foreground">{p.role}</span></span>
                {waiting.has(p.id) && <span className="size-2 shrink-0 rounded-full bg-warn" role="img" aria-label="Espera respuesta" title="Espera respuesta" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
