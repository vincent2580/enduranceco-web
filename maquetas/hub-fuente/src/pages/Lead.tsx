import { Link, Navigate, useParams } from 'react-router'
import { EmptyState, PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { isClient, orgOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { LeadScope } from '@/state/lead-scope'
import { useTrafico } from '@/state/trafico'
import { Ficha } from './Cliente'
import { ownerIndex } from './trafico/reparto'
import { useOwners } from './trafico/util'

/** Ficha de un lead, empresa o persona: la misma que la de cliente. Si ya se ha convertido, lleva a su proyecto. */
export default function Lead() {
  const { id } = useParams()
  const { ds } = useHub()
  const t = useTrafico()
  const owners = useOwners()
  const client = ds.orgs.find((o) => o.leadId === id || (o.id === id && isClient(ds, o.id)))
  if (client) return <Navigate to={`/clientes/${client.id}`} replace />
  const org = orgOf(ds, id)
  if (org) return <Ficha key={org.id} org={org} />
  const lead = t.leads.find((l) => l.id === id)
  if (!lead)
    return (
      <>
        <PageHeader title="Lead no encontrado" />
        <EmptyState title="Este lead no está aquí" text="Al recargar, la demo empieza de cero." action={<Button asChild><Link to="/leads">Ver los leads</Link></Button>} />
      </>
    )
  return <LeadScope key={lead.id} lead={lead} ownerId={owners[ownerIndex(lead.id)].id}>{(o) => <Ficha org={o} />}</LeadScope>
}
