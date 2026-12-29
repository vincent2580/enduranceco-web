/** Todos los leads en una sola lista: empresas con una oportunidad y personas que llegan por el ebook o a mano. Quien ya es cliente no sale. */
import { originOf, stageOf } from '@/data/leads'
import { toDay } from '@/data/build'
import type { Lead, LeadStage } from '@/data/trafico'
import { withLead } from '@/data/leads'
import type { Day, Deal, Org, Servicio } from '@/data/types'
import { isClient, ownersOf } from '@/lib/selectors'
import { ownerIndex } from '@/pages/trafico/reparto'
import { useOwners } from '@/pages/trafico/util'
import { useHub } from './hub'
import { useTrafico } from './trafico'

export interface FilaLead {
  id: string
  name: string
  service: Servicio
  stage: LeadStage
  value: number
  origin: string
  /** Desde cuándo está, o último cambio. */
  at: Day
  next: string
  ownerIds: string[]
  /** Falta el permiso para mandarle ofertas. */
  noConsent: boolean
  lostReason?: string
  orgId: string
  org: Org
  deal: Deal
  lead?: Lead
}
export function useLeads() {
  const { ds, me, actions } = useHub()
  const t = useTrafico()
  const owners = useOwners()
  const personas = t.leads.filter((l) => stageOf(l) !== 'ganado').map((l): FilaLead => {
    const { org, ds: con } = withLead(ds, l, t.products.find((p) => p.id === l.product)!, owners[ownerIndex(l.id)].id)
    const deal = con.deals.find((d) => d.id === `d-${l.id}`)!
    return { id: l.id, name: l.name, service: l.product, stage: stageOf(l), value: deal.value, origin: originOf(l), at: toDay(new Date(l.at)), next: deal.nextStep, ownerIds: ownersOf(org), noConsent: !l.consent, lostReason: deal.lostReason, orgId: l.id, org, deal, lead: l }
  })
  const empresas = ds.deals.filter((d) => d.stage !== 'ganado' && !isClient(ds, d.orgId)).flatMap((d): FilaLead[] => {
    const org = ds.orgs.find((o) => o.id === d.orgId)
    return org ? [{ id: d.id, name: org.name, service: d.service, stage: d.stage, value: d.value, origin: org.kind === 'antiguo cliente' ? 'Antiguo cliente' : 'Contacto directo', at: toDay(new Date(d.updatedAt)), next: d.nextStep, ownerIds: ownersOf(d.ownerIds ? d : org.ownerIds ? org : d), noConsent: false, lostReason: d.lostReason, orgId: org.id, org, deal: d }] : []
  })
  const rows = [...empresas, ...personas].sort((a, b) => b.at.localeCompare(a.at))
  return {
    rows,
    move: (l: FilaLead, stage: LeadStage, lostReason?: string) => {
      if (l.lead) t.moveLead(l.id, stage, me.id, lostReason ? { lostReason } : {})
      else if (lostReason) actions.updateRecord('deal', l.id, { stage, lostReason, updatedAt: new Date().toISOString() }, 'Lead en «Perdido»')
      else actions.moveDeal(l.id, stage)
    },
    assign: (l: FilaLead, ids: string[]) => (l.lead ? t.saveLead(l.id, { ownerId: ids[0], ownerIds: ids }, ids.length > 1 ? 'Responsables cambiados' : 'Responsable cambiado') : actions.assign([['deal', l.id], ['org', l.orgId]], ids)),
  }
}
