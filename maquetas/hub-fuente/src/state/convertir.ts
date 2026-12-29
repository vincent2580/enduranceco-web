/** Un lead pasa a cliente: deja de estar en «Leads» y se crean su proyecto y su contrato. */
import { TODAY, toDay } from '@/data/build'
import { extra } from '@/data/ficha'
import { withLead } from '@/data/leads'
import { isClient } from '@/lib/selectors'
import { masDias } from '@/data/facturacion'
import { servicio } from '@/data/servicios'
import type { Contact, Contract, Deal, Org, Project, Servicio } from '@/data/types'
import type { Hueco } from '@/lib/huecos'
import { useHub } from './hub'
import { estado, type Item } from './tareas'

let n = 0
export interface Conversion { name: string; service: Servicio; value: number; ownerIds: string[]; start: string; /** Días reservados en la agenda para darlo. */ hueco?: Hueco }

export function useConvertir() {
  const { ds, skinId, actions } = useHub()
  /** Devuelve el proyecto nuevo. `deal`: la oportunidad que se gana. */
  return (org: Org, deal: Deal | undefined, c: Conversion): string => {
    const ya = isClient(ds, org.id), hoy = toDay(TODAY), at = new Date().toISOString(), uid = `${Date.now().toString(36)}${++n}`
    const { lead } = extra(org)
    // Todas sus oportunidades siguen en la ficha de cliente; la elegida queda ganada.
    const propias = extra(org).fichaDeals ?? [], primera = lead && withLead(ds, lead, { id: lead.product, name: servicio(lead.product) }, org.ownerId).ds.deals.find((d) => d.id === `d-${lead.id}`)
    const orgId = lead ? `cliente-${lead.id}` : org.id
    const base = org.name.toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X')
    let key = base
    for (let i = 2; ds.projects.some((p) => p.key === key); i++) key = `${base}${i}`
    const deals = [...(primera ? [primera] : []), ...propias].map((d) => ({ ...d, orgId, ...(d.id === deal?.id && { stage: 'ganado' as const, value: c.value, updatedAt: at }) }))
    const project: Project = {
      id: `pr-${uid}`, key, name: c.name, orgId, service: c.service, ownerId: c.ownerIds[0], ownerIds: c.ownerIds, memberIds: c.ownerIds, status: 'por_empezar', health: 'verde', healthNote: ya ? 'Proyecto nuevo. Falta la primera reunión.' : 'Cliente nuevo. Falta la primera reunión.', progress: 0,
      summary: `${servicio(c.service)} para ${org.name}.`, nextMilestone: { title: 'Primera reunión', date: c.start }, openQuestions: [], channelId: null,
      startHere: { purpose: org.about || `${org.name} ha contratado: ${c.name}.`, decisions: [], history: [{ date: hoy, text: ya ? 'Contrata otro servicio.' : 'Pasa de lead a cliente.' }], nextSteps: ['Fijar la primera reunión', 'Preparar el trabajo', 'Enviar la primera factura'], documents: [], people: c.ownerIds.map((personId) => ({ personId, does: 'Lleva el proyecto' })) },
    }
    const contract: Contract = { id: `k-${uid}`, orgId, projectId: project.id, title: c.name, start: c.start, end: masDias(c.start, 90), ceiling: c.value, invoiced: 0, source: { kind: 'manual', label: 'al convertir el lead' } }
    // Una persona interesada se convierte en ficha de cliente, con lo que ya había apuntado.
    const { lead: _, ...ficha } = org as Org & { lead?: unknown }
    const nuevo: Org | null = lead ? { ...ficha, id: orgId, leadId: lead.id, kind: 'cliente', sector: 'Particular', city: org.city || 'Sin ciudad', ownerId: c.ownerIds[0], ownerIds: c.ownerIds, contactEveryDays: 30, fichaDeals: deals } as Org : null
    const contacto: Contact | null = lead ? { id: `${lead.id}-p`, orgId, name: lead.name, role: 'Cliente', email: lead.email, main: true, source: { kind: 'crm', label: 'ficha del lead' } } : null
    const reserva: Item | null = c.hueco ? { id: `reserva-${uid}`, kind: 'evento', title: `${servicio(c.service)}: ${org.name}`, day: c.hueco.from, last: c.hueco.to, min: 60, who: [c.hueco.personId], orgId, projectId: project.id, done: false, from: 'propia' } : null
    actions.apply(
      (o) => ({
        acciones: ((st) => ({ ...st, own: [...(reserva ? [reserva] : []), ...st.own.map((i) => (i.orgId === org.id ? { ...i, orgId, title: i.title.replace(' (por confirmar)', '') } : i))] }))(estado(o, skinId)),
        projects: [project, ...(o.projects ?? [])],
        contracts: c.value ? [contract, ...(o.contracts ?? [])] : o.contracts,
        ...(nuevo && { orgs: [...(o.orgs ?? []), nuevo], extraContacts: [...o.extraContacts, contacto!] }),
        ...(!nuevo && { patches: { ...o.patches, [`org:${org.id}`]: { ...o.patches[`org:${org.id}`], kind: 'cliente', ownerId: c.ownerIds[0], ownerIds: c.ownerIds, ...(propias.length && { fichaDeals: deals }) }, ...(deal && ds.deals.some((d) => d.id === deal.id) && { [`deal:${deal.id}`]: { ...o.patches[`deal:${deal.id}`], stage: 'ganado', value: c.value, updatedAt: at } }) } }),
      }),
      { text: ya ? 'Proyecto creado' : 'Ya es cliente', detail: `${org.name}. Su proyecto está en «Proyectos».` },
      { kind: 'cliente', text: ya ? `Ganó «${c.name}» con ${org.name}` : `Convirtió a ${org.name} en cliente: ${c.name}`, orgId, projectId: project.id },
    )
    return project.id
  }
}
