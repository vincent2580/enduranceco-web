import { Link, useParams } from 'react-router'
import { EmptyState, PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { LeadScope } from '@/state/lead-scope'
import { useTrafico } from '@/state/trafico'
import { Ficha } from './Cliente'
import { useOwners } from './trafico/util'

/** Ficha de un lead: la misma que la de cliente. */
export default function Lead() {
  const { id } = useParams()
  const t = useTrafico()
  const owners = useOwners()
  const lead = t.leads.find((l) => l.id === id && l.product)
  if (!lead)
    return (
      <>
        <PageHeader title="Lead no encontrado" />
        <EmptyState title="Este lead no está aquí" text="Al recargar, la demo empieza de cero." action={<Button asChild><Link to="/leads">Ver los leads</Link></Button>} />
      </>
    )
  return <LeadScope key={lead.id} lead={lead} ownerId={owners[ownerIndex(lead.id)].id}>{(org) => <Ficha org={org} />}</LeadScope>
}
/** Reparto fijo entre las dos personas que llevan la captación. */
export const ownerIndex = (id: string): 0 | 1 => (([...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2) as 0 | 1)
