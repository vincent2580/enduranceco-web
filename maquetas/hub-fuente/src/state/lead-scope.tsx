/** La ficha de cliente, con un lead dentro: ve sus datos como si fuera una organización y guarda los cambios en el lead. */
import { type ReactNode, useMemo } from 'react'
import { withLead } from '@/data/leads'
import type { Lead, LeadStage } from '@/data/trafico'
import type { Org } from '@/data/types'
import { type Hub, HubCtx, useHub } from './hub'
import { useTrafico } from './trafico'

export function LeadScope({ lead, ownerId, children }: { lead: Lead; ownerId: string; children: (org: Org) => ReactNode }) {
  const hub = useHub()
  const t = useTrafico()
  const product = t.products.find((p) => p.id === lead.product) ?? t.products[0]
  const { ds, org } = useMemo(() => withLead(hub.ds, lead, product, ownerId), [hub.ds, lead, product, ownerId])
  const value: Hub = {
    ...hub, ds,
    actions: {
      ...hub.actions,
      moveDeal: (_id, stage) => t.moveLead(lead.id, stage as LeadStage, hub.me.id),
      updateRecord: (type, id, patch, text) => {
        if (type === 'org' && id === lead.id) t.saveLead(lead.id, patch, text)
        else if (type === 'deal' && id === `d-${lead.id}`) t.moveLead(lead.id, patch.stage as LeadStage | undefined, hub.me.id, patch, text)
        else hub.actions.updateRecord(type, id, patch, text)
      },
    },
  }
  return <HubCtx.Provider value={value}>{children(org)}</HubCtx.Provider>
}
