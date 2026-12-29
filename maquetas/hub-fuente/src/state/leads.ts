/** Todos los leads en una sola lista: empresas con una oportunidad y personas que llegan por el ebook o a mano. Quien ya es cliente no sale. */
import { extra } from '@/data/ficha'
import { leadStageLabel, originOf, stageOf } from '@/data/leads'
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
  /** Añadida en la demo: se guarda en la ficha del lead. */
  extra?: boolean
}
/** Leads distintos: uno puede tener varias oportunidades. */
export const cuantos = (rows: FilaLead[]) => new Set(rows.map((l) => l.orgId)).size

let n = 0
export function useLeads() {
  const { ds, me, actions } = useHub()
  const t = useTrafico()
  const owners = useOwners()
  /** Las otras oportunidades del mismo lead, cada una con su etapa. */
  const mas = (l: FilaLead) => (extra(l.org).fichaDeals ?? []).filter((d) => d.stage !== 'ganado').map((d): FilaLead => ({ ...l, id: d.id, service: d.service, stage: d.stage, value: d.value, at: toDay(new Date(d.updatedAt)), next: d.nextStep, lostReason: d.lostReason, ownerIds: ownersOf(d), deal: d, extra: true }))
  const personas = t.leads.filter((l) => stageOf(l) !== 'ganado').flatMap((l): FilaLead[] => {
    const { org, ds: con } = withLead(ds, l, t.products.find((p) => p.id === l.product)!, owners[ownerIndex(l.id)].id)
    const deal = con.deals.find((d) => d.id === `d-${l.id}`)!
    const fila: FilaLead = { id: l.id, name: l.name, service: l.product, stage: stageOf(l), value: deal.value, origin: originOf(l), at: toDay(new Date(l.at)), next: deal.nextStep, ownerIds: ownersOf(org), noConsent: !l.consent, lostReason: deal.lostReason, orgId: l.id, org, deal, lead: l }
    return [fila, ...mas(fila)]
  })
  const empresas = ds.deals.filter((d) => d.stage !== 'ganado' && !isClient(ds, d.orgId)).flatMap((d): FilaLead[] => {
    const org = ds.orgs.find((o) => o.id === d.orgId)
    return org ? [{ id: d.id, name: org.name, service: d.service, stage: d.stage, value: d.value, origin: org.kind === 'antiguo cliente' ? 'Antiguo cliente' : 'Contacto directo', at: toDay(new Date(d.updatedAt)), next: d.nextStep, ownerIds: ownersOf(d.ownerIds ? d : org.ownerIds ? org : d), noConsent: false, lostReason: d.lostReason, orgId: org.id, org, deal: d }] : []
  })
  const otras = [...new Map(empresas.map((l) => [l.orgId, l])).values()].flatMap(mas)
  const rows = [...empresas, ...otras, ...personas].sort((a, b) => b.at.localeCompare(a.at))
  const guardar = (l: FilaLead, deals: Deal[], text: string) => (l.lead ? t.saveLead(l.orgId, { fichaDeals: deals }, text) : actions.updateRecord('org', l.orgId, { fichaDeals: deals }, text))
  const cambiar = (l: FilaLead, p: Partial<Deal>, text: string) => guardar(l, (extra(l.org).fichaDeals ?? []).map((d) => (d.id === l.id ? { ...d, ...p } : d)), text)
  return {
    rows,
    /** Otra oportunidad para el mismo lead: sale como una tarjeta más. */
    add: (l: FilaLead, p: Partial<Deal>) => guardar(l, [...(extra(l.org).fichaDeals ?? []), { ...p, id: `servicio-${Date.now().toString(36)}${++n}`, orgId: l.orgId, stage: 'nuevo', ownerIds: l.ownerIds, ownerId: l.ownerIds[0], updatedAt: new Date().toISOString(), source: { kind: 'manual', label: 'añadida en Leads' } } as Deal], `Oportunidad «${p.title}» añadida`),
    move: (l: FilaLead, stage: LeadStage, lostReason?: string) => {
      if (l.extra) cambiar(l, { stage, updatedAt: new Date().toISOString(), ...(lostReason ? { lostReason } : {}) }, `«${l.deal.title}» en «${leadStageLabel(stage)}»`)
      else if (l.lead) t.moveLead(l.id, stage, me.id, lostReason ? { lostReason } : {})
      else if (lostReason) actions.updateRecord('deal', l.id, { stage, lostReason, updatedAt: new Date().toISOString() }, 'Lead en «Perdido»')
      else actions.moveDeal(l.id, stage)
    },
    assign: (l: FilaLead, ids: string[]) => (l.extra ? cambiar(l, { ownerId: ids[0], ownerIds: ids }, ids.length > 1 ? 'Responsables cambiados' : 'Responsable cambiado') : l.lead ? t.saveLead(l.id, { ownerId: ids[0], ownerIds: ids }, ids.length > 1 ? 'Responsables cambiados' : 'Responsable cambiado') : actions.assign([['deal', l.id], ['org', l.orgId]], ids)),
  }
}
