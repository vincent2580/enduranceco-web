import { Search } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { EmptyState, PersonChip } from '@/components/shared'
import { Badge, Button, Card, Input, Picker } from '@/components/ui'
import { daysFromToday, fmtAgo, fmtDate, fmtMoney } from '@/lib/format'
import { orgContracts } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { isDue, openDeals, ORG_KIND, total } from './extra-data'

const FILTERS = [
  { value: 'todas', label: 'Todas' },
  { value: 'cliente', label: 'Clientes' },
  { value: 'prospecto', label: 'Prospectos' },
  { value: 'antiguo cliente', label: 'Antiguos clientes' },
  { value: 'toca', label: 'Toca hablar', hint: 'Ha pasado más tiempo del acordado' },
] as const
type Filter = (typeof FILTERS)[number]['value']

const COLS = 'lg:grid lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.4fr)] lg:items-center lg:gap-4'
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

/** Una celda: en el móvil lleva su nombre delante. */
const Dato = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <div className={cn('flex min-w-0 items-center justify-between gap-3 text-sm max-lg:py-0.5 lg:block', className)}>
    <span className="shrink-0 text-[13px] text-muted-foreground lg:sr-only">{label}</span>
    <span className="min-w-0 truncate">{children}</span>
  </div>
)

export function Organizaciones({ ownerId }: { ownerId: string }) {
  const { ds } = useHub()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('todas')
  const rows = ds.orgs
    .filter((o) => ownerId === 'todos' || o.ownerId === ownerId)
    .filter((o) => filter === 'todas' || (filter === 'toca' ? isDue(o) : o.kind === filter))
    .filter((o) => norm(`${o.name} ${o.sector} ${o.city} ${ds.contacts.filter((c) => c.orgId === o.id).map((c) => c.name).join(' ')}`).includes(norm(q.trim())))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <div className="relative min-w-0 flex-1 basis-56 sm:max-w-xs">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" aria-label="Buscar organización o contacto" placeholder="Nombre o contacto" value={q} onChange={(e) => setQ(e.target.value)} className="h-9 pl-9 max-lg:text-base" />
        </div>
        <Picker label="Mostrar" value={filter} onChange={setFilter} options={[...FILTERS]} />
        <span className="tnum ml-auto pr-2 text-[13px] text-muted-foreground">{rows.length} de {ds.orgs.length}</span>
      </div>
      <div aria-hidden className={cn('hidden border-b px-5 py-2 text-xs font-medium text-muted-foreground', COLS)}>
        <span>Organización</span><span>Tipo</span><span>Responsable</span><span>En negociación</span><span>Contrato hasta</span><span>Último contacto</span>
      </div>
      {rows.length === 0 ? (
        <div className="p-5"><EmptyState title="Ninguna organización con estos filtros" action={<Button size="sm" variant="outline" onClick={() => { setQ(''); setFilter('todas') }}>Ver todas</Button>} /></div>
      ) : (
        <ul className="divide-y">
          {rows.map((o) => {
            const value = total(openDeals(ds, o.id))
            const end = orgContracts(ds, o.id).map((c) => c.end).sort().at(-1)
            const soon = end && daysFromToday(end) <= 60
            return (
              <li key={o.id} className={cn('relative px-5 py-3 transition-colors hover:bg-muted/60', COLS)}>
                <div className="min-w-0 max-lg:mb-1.5">
                  <Link to={`/clientes/${o.id}`} className="block truncate font-medium after:absolute after:inset-0 hover:text-primary">{o.name}</Link>
                  <span className="block truncate text-[13px] text-muted-foreground">{o.sector}, {o.city}</span>
                </div>
                <Dato label="Tipo"><Badge tone={ORG_KIND[o.kind].tone}>{ORG_KIND[o.kind].label}</Badge></Dato>
                <Dato label="Responsable"><PersonChip id={o.ownerId} /></Dato>
                <Dato label="En negociación" className="tnum">{value ? fmtMoney(value) : <span className="text-muted-foreground">Nada abierto</span>}</Dato>
                <Dato label="Contrato hasta">{end ? <span className={soon ? 'font-medium text-warn' : undefined}>{fmtDate(end)}</span> : <span className="text-muted-foreground">Sin contrato</span>}</Dato>
                <Dato label="Último contacto">{fmtAgo(o.lastContact)}{isDue(o) && <Badge tone="warn" className="ml-2">Toca hablar</Badge>}</Dato>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
