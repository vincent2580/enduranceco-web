import { Building2, ChevronDown, Eye, EyeOff, Plus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Responsables } from '@/components/responsables'
import { HealthBadge, ProjectStatusBadge, SourceChip } from '@/components/shared'
import { Badge, Button, Card, Dialog, Progress } from '@/components/ui'
import { cifOf, extra } from '@/data/ficha'
import type { Contact, Org } from '@/data/types'
import { fmtAgo, fmtDay, fmtMoney, plural } from '@/lib/format'
import { ownersOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { isClosed, ORG_KIND, openDeals, total } from '../clientes/extra-data'
import { Empieza } from '../proyecto/Empieza'
import { Inicial } from './Inicial'

const Fila = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-10 flex-1 items-center justify-between gap-3 border-t py-2 text-sm">
    <dt className="shrink-0 text-[13px] text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-right">{children}</dd>
  </div>
)

/** Columna izquierda: quién es el cliente y con quién se habla. */
export function Datos({ org, people, personId, waiting, onPick, onAdd }: { org: Org; people: Contact[]; personId: string; waiting: Set<string>; onPick: (id: string) => void; onAdd: () => void }) {
  const { ds, actions } = useHub()
  const [cif, setCif] = useState(false)
  const [all, setAll] = useState(false)
  const [ver, setVer] = useState<string | null>(null)
  const code = cifOf(ds, org)
  const open = [...openDeals(ds, org.id), ...(extra(org).fichaDeals ?? []).filter((d) => !isClosed(d))]
  const projects = ds.projects.filter((p) => p.orgId === org.id)
  const visto = projects.find((p) => p.id === ver)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
    {/* Un rectángulo áureo: el alto es 1,618 veces el ancho. Al desplegar los datos crece solo a lo alto. */}
    <Card className={cn('p-4 xl:flex xl:flex-col', !all && 'xl:aspect-[1/1.618]')}>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><Building2 size={19} aria-hidden /></span>
        <div className="min-w-0">
          <h2 className="text-lg leading-tight">{org.name}</h2>
          <Badge tone={ORG_KIND[org.kind].tone} className="mt-1.5">{ORG_KIND[org.kind].label}</Badge>
        </div>
      </div>
      <dl className="flex flex-1 flex-col">
        <Fila label="Responsable"><Responsables ids={ownersOf(projects.find((p) => p.status !== 'terminado') ?? projects[0] ?? org)} de={org.name} className="-mr-1.5 max-w-[calc(100%+0.375rem)]" onChange={(ids) => actions.assign([['org', org.id], ...ds.projects.filter((p) => p.orgId === org.id).map((p): ['project', string] => ['project', p.id]), ...ds.deals.filter((d) => d.orgId === org.id && !isClosed(d)).map((d): ['deal', string] => ['deal', d.id])], ids)} /></Fila>
        <Fila label="CIF"><span className="tnum inline-flex items-center gap-1">{cif ? code : `•••••${code.slice(-3)}`}<Button variant="ghost" size="icon-sm" className="-mr-2" aria-label={cif ? 'Ocultar el CIF' : 'Ver el CIF'} onClick={() => setCif(!cif)}>{cif ? <EyeOff size={15} /> : <Eye size={15} />}</Button></span></Fila>
        <Fila label="Sector">{org.sector}</Fila>
        <Fila label="Ciudad">{org.city}</Fila>
        <Fila label="Contacto">{fmtAgo(org.lastContact)}</Fila>
        <Fila label="En curso">{open.length ? <>{plural(open.length, 'oportunidad', 'oportunidades')}{total(open) > 0 && <>, <span className="whitespace-nowrap">{fmtMoney(total(open))}</span></>}</> : 'Nada abierto'}</Fila>
      </dl>
      {all && (
        <div className="space-y-3 border-t pt-3 text-sm">
          <p className="text-soft">{org.about}</p>
          <dl className="space-y-3">{org.facts.map((f) => <div key={f.label}><dt className="text-[13px] text-muted-foreground">{f.label}</dt><dd className="mb-1 font-medium">{f.value}</dd><dd><SourceChip source={f.source} /></dd></div>)}</dl>
        </div>
      )}
      <Button variant="outline" size="sm" className="mt-3 w-full" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Ver menos' : 'Ver todos los datos'}<ChevronDown size={14} className={cn('transition-transform', all && 'rotate-180')} aria-hidden /></Button>
    </Card>

    <Card className="grid gap-4 p-4">
      {projects.length > 0 && (
        <div>
          <h3 className="mb-2 font-sans text-[13px] font-normal tracking-normal text-muted-foreground">{projects.length > 1 ? 'Proyectos' : 'Proyecto'}</h3>
          <ul className="grid gap-2">
            {projects.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => setVer(p.id)} title="Ver el proyecto" className="w-full rounded-lg bg-muted/70 px-3 py-2.5 text-left transition-colors hover:bg-boton">
                  <span className="block text-sm font-medium">{p.name}</span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5"><ProjectStatusBadge status={p.status} />{p.health !== 'verde' && <HealthBadge health={p.health} />}</span>
                  <span className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><Progress value={p.progress} label={`Avance de ${p.name}`} className="flex-1" /><span className="tnum">{p.progress} %</span></span>
                  {p.status !== 'terminado' && <span className="mt-1.5 block text-[13px] text-soft">{p.nextMilestone.title}, {fmtDay(p.nextMilestone.date)}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={cn(projects.length > 0 && 'border-t pt-3')}>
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
      {visto && <Dialog open onOpenChange={(o) => !o && setVer(null)} title={visto.name} text={visto.summary} className="sm:top-[6vh] sm:w-[min(72rem,calc(100vw-2rem))]"><Empieza p={visto} /></Dialog>}
    </Card>
    </div>
  )
}
