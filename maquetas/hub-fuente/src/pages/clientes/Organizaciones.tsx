import { Link, useNavigate } from 'react-router'
import { PersonChip } from '@/components/shared'
import { BarraTablero, type Col, ListaTablero, useTablero } from '@/components/tablero'
import { Badge } from '@/components/ui'
import { toDay } from '@/data/build'
import type { Org } from '@/data/types'
import { daysFromToday, fmtAgo, fmtDate, fmtMoney } from '@/lib/format'
import { orgContracts, personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { isDue, openDeals, ORG_KIND, total } from './extra-data'

export function Organizaciones({ ownerId }: { ownerId: string }) {
  const { ds } = useHub()
  const go = useNavigate()
  const end = (o: Org) => orgContracts(ds, o.id).map((c) => c.end).sort().at(-1)
  const cols: Col<Org>[] = [
    { id: 'nombre', label: 'Organización', tipo: 'texto', valor: (o) => `${o.name} ${o.sector} ${o.city} ${ds.contacts.filter((c) => c.orgId === o.id).map((c) => c.name).join(' ')}`, ver: (o) => <span className="block min-w-0"><Link to={`/clientes/${o.id}`} className="block font-medium hover:text-primary hover:underline">{o.name}</Link><span className="block text-[13px] text-muted-foreground">{o.sector}, {o.city}</span></span> },
    { id: 'tipo', label: 'Tipo', tipo: 'lista', valor: (o) => ORG_KIND[o.kind].label, ver: (o) => <Badge tone={ORG_KIND[o.kind].tone}>{ORG_KIND[o.kind].label}</Badge> },
    { id: 'responsable', label: 'Responsable', tipo: 'lista', valor: (o) => personOf(ds, o.ownerId)?.name, ver: (o) => <PersonChip id={o.ownerId} /> },
    { id: 'negociacion', label: 'En negociación', tipo: 'num', unidad: '€', valor: (o) => total(openDeals(ds, o.id)) || null, ver: (o) => { const v = total(openDeals(ds, o.id)); return v ? fmtMoney(v) : '' }, suma: fmtMoney },
    { id: 'contrato', label: 'Contrato hasta', tipo: 'fecha', valor: end, ver: (o) => { const e = end(o); return e ? <span className={daysFromToday(e) <= 60 ? 'font-medium text-warn' : undefined}>{fmtDate(e)}</span> : '' } },
    { id: 'contacto', label: 'Último contacto', tipo: 'fecha', valor: (o) => toDay(new Date(o.lastContact)), ver: (o) => fmtAgo(o.lastContact) },
    { id: 'toca', label: 'Seguimiento', tipo: 'lista', valor: (o) => (isDue(o) ? 'Toca hablar' : 'Al día'), ver: (o) => (isDue(o) ? <Badge tone="warn">Toca hablar</Badge> : <span className="text-muted-foreground">Al día</span>) },
  ]
  const filas = ds.orgs.filter((o) => ownerId === 'todos' || o.ownerId === ownerId).sort((a, b) => a.name.localeCompare(b.name, 'es'))
  const tb = useTablero({ id: 'organizaciones', filas, cols, soloLista: true })
  return <><BarraTablero tb={tb} /><ListaTablero tb={tb} clave={(o) => o.id} abrir={(o) => go(`/clientes/${o.id}`)} /></>
}
