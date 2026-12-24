import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar, EmptyState, SourceChip } from '@/components/shared'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import type { Project } from '@/data/types'
import { stageLabel } from '@/lib/constants'
import { daysFromToday, fmtAgo, fmtDate, fmtDay, fmtMoney } from '@/lib/format'
import { orgContracts, orgDeals, orgOf, personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'

/** Lo que conviene saber del cliente al trabajar en el proyecto. El detalle está en su ficha. */
export function Cliente({ p }: { p: Project }) {
  const { ds } = useHub()
  const org = orgOf(ds, p.orgId)
  if (!org) return <EmptyState title="Proyecto interno" text="No tiene cliente. Es trabajo del propio equipo." />
  const contacts = ds.contacts.filter((c) => c.orgId === org.id)
  const contracts = orgContracts(ds, org.id)
  const deals = orgDeals(ds, org.id)
  const owner = personOf(ds, org.ownerId)!
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
      <Card className="p-5 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 basis-72">
            <h2 className="text-lg">{org.name}</h2>
            <p className="text-[13px] text-muted-foreground">{org.sector}, {org.city}</p>
            <p className="mt-2 max-w-[68ch] text-soft">{org.about}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">Responsable: <Avatar person={owner} size={20} />{owner.name}</span>
              <span>Último contacto: {fmtAgo(org.lastContact)}</span>
            </p>
          </div>
          <Button asChild><Link to={`/clientes/${org.id}`}>Abrir ficha del cliente<ArrowRight size={15} aria-hidden /></Link></Button>
        </div>
      </Card>
      <Card>
        <CardHeader title="Contactos" />
        <ul className="divide-y border-t">
          {contacts.map((c) => (
            <li key={c.id} className="px-5 py-3 text-sm">
              <p className="font-medium">{c.name}{c.main && <Badge tone="primary" className="ml-2">Principal</Badge>}</p>
              <p className="text-muted-foreground">{c.role}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-soft"><span className="inline-flex min-w-0 items-center gap-1.5"><Mail size={13} className="shrink-0" aria-hidden /><span className="break-all">{c.email}</span></span><SourceChip source={c.source} /></p>
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <CardHeader title="Contratos y oportunidades" action={<Badge tone="warn">Importes inventados</Badge>} />
        <ul className="divide-y border-t text-sm">
          {contracts.map((c) => {
            const left = daysFromToday(c.end)
            return (
              <li key={c.id} className="px-5 py-3">
                <p className="flex flex-wrap items-center gap-2 font-medium">{c.title}{c.projectId === p.id && <Badge>Este proyecto</Badge>}{left >= 0 && left <= 60 && <Badge tone="warn">Acaba en {left} días</Badge>}</p>
                <p className="tnum text-[13px] text-muted-foreground">Contrato hasta {fmtDate(c.end)}. Facturado {fmtMoney(c.invoiced)} de {fmtMoney(c.ceiling)}.</p>
              </li>
            )
          })}
          {deals.map((d) => (
            <li key={d.id} className="px-5 py-3">
              <p className="flex flex-wrap items-center gap-2 font-medium">{d.title}<Badge className={d.stage === 'ganado' ? 'bg-primary text-primary-foreground' : undefined} tone={d.stage === 'ganado' ? 'primary' : d.stage === 'perdido' ? 'bad' : 'info'}>{stageLabel(d.stage)}</Badge></p>
              <p className="tnum text-[13px] text-muted-foreground">Oportunidad de {fmtMoney(d.value)}{d.stage !== 'ganado' && d.stage !== 'perdido' && `. ${d.nextStep}. Cierre previsto: ${fmtDay(d.closeDate)}`}</p>
            </li>
          ))}
          {contracts.length + deals.length === 0 && <li className="px-5 py-4 text-muted-foreground">Sin contratos ni oportunidades.</li>}
        </ul>
      </Card>
    </div>
  )
}
