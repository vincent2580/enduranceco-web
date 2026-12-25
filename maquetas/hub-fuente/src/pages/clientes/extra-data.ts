/** Cálculos y textos propios de Clientes. Lo que se guarda va dentro de la organización, con updateRecord(). */
import { IA } from '@/nombre-asistente'
import { toDay } from '@/data/build'
import type { FichaExtra } from '@/data/ficha'
import type { Contract, Dataset, Deal, Org, Proposal, TouchPoint } from '@/data/types'
import { OPEN_STAGES, stageLabel } from '@/lib/constants'
import { daysFromToday, fmtDate } from '@/lib/format'
import { orgDeals, projectOf, taskOf } from '@/lib/selectors'

/** Correo aprobado en la demo. */
export interface SentMail {
  id: string
  at: string
  byId: string
  to: string
  body: string
}
/** Campo que añade esta pantalla a la organización. */
export const mailsOf = (o: Org): SentMail[] => (o as Org & { sentMails?: SentMail[] }).sentMails ?? []

export const ORG_KIND: Record<Org['kind'], { label: string; tone: 'primary' | 'info' | 'neutral' }> = {
  cliente: { label: 'Cliente', tone: 'primary' },
  prospecto: { label: 'Prospecto', tone: 'info' },
  'antiguo cliente': { label: 'Antiguo cliente', tone: 'neutral' },
}
export const LOST_REASONS = ['Sin presupuesto', 'Eligieron a otra empresa', 'No es el momento', 'Dejaron de contestar', 'Otro motivo']

export const daysSince = (o: Org): number => -daysFromToday(o.lastContact)
/** Ha pasado más tiempo del acordado para esta organización. */
export const isDue = (o: Org): boolean => daysSince(o) > o.contactEveryDays
export const openDeals = (ds: Dataset, orgId: string): Deal[] => orgDeals(ds, orgId).filter((d) => OPEN_STAGES.includes(d.stage))
export const total = (deals: Deal[]): number => deals.reduce((n, d) => n + d.value, 0)
export const isClosed = (d: Deal): boolean => !OPEN_STAGES.includes(d.stage)

/** Qué hay preparado para cuando acabe un contrato: un negocio abierto, uno ganado después de firmarlo, o nada. */
export function followUp(ds: Dataset, c: Contract): { text: string; missing: boolean } {
  const open = openDeals(ds, c.orgId)[0]
  if (open) return { text: `Hay una oportunidad abierta: «${open.title}», en ${stageLabel(open.stage)}.`, missing: false }
  const won = orgDeals(ds, c.orgId).find((d) => d.stage === 'ganado' && toDay(new Date(d.updatedAt)) > c.start)
  if (won) return { text: `Ya está ganado: «${won.title}».`, missing: false }
  return { text: 'No hay ninguna oportunidad abierta para seguir.', missing: true }
}

/** Organización a la que afecta una propuesta del asistente. */
export function proposalOrg(ds: Dataset, p: Proposal): string | null | undefined {
  const { type, id } = p.target
  if (type === 'org') return id
  if (type === 'deal') return ds.deals.find((d) => d.id === id)?.orgId
  if (type === 'contract') return ds.contracts.find((c) => c.id === id)?.orgId
  return projectOf(ds, type === 'project' ? id : taskOf(ds, id)?.projectId)?.orgId
}

export interface StoryItem {
  id: string
  at: string
  kind: TouchPoint['kind'] | 'cambio'
  title: string
  text: string
  personId: string
  source: TouchPoint['source']
}
/** Historia de la organización: contactos de los datos, correos aprobados en la demo y cambios hechos en la demo. */
export function story(ds: Dataset, org: Org): StoryItem[] {
  return [
    ...ds.touchpoints.filter((t) => t.orgId === org.id).map((t) => ({ id: t.id, at: t.at, kind: t.kind, title: t.title, text: t.summary, personId: t.personId, source: t.source })),
    ...mailsOf(org).map((m) => ({ id: m.id, at: m.at, kind: 'correo' as const, title: `Correo a ${m.to}`, text: m.body, personId: m.byId, source: { kind: 'correo' as const, label: `enviado vía ${IA.el}` } })),
    ...ds.activity.filter((a) => a.orgId === org.id && a.id.startsWith('log-')).map((a) => ({ id: a.id, at: a.at, kind: 'cambio' as const, title: a.text, text: '', personId: a.actorId, source: { kind: 'crm' as const, label: 'cambio en el Hub' } })),
  ].sort((a, b) => b.at.localeCompare(a.at))
}

/** Correo que el asistente prepara: por contrato que acaba o por falta de contacto. */
export function mailDraft(ds: Dataset, org: Org, meName: string, contract?: Contract): { to: string; body: string } {
  const rows = ds.contacts.filter((c) => c.orgId === org.id)
  const to = (rows.find((c) => c.main) ?? rows[0])?.name ?? org.name
  const { lead } = org as Org & FichaExtra
  if (lead) return { to, body: `Hola, ${to.split(' ')[0]}:\n\n${lead.consent ? `¿Cómo va todo? Si quieres seguir practicando, te cuento cómo es «${org.sector}».` : '¿Has podido abrir el ebook? Si tienes alguna duda, contéstame a este correo.'}\n\nUn saludo,\n${meName}` }
  const deal = openDeals(ds, org.id)[0]
  const middle = contract
    ? `El contrato «${contract.title}» acaba el ${fmtDate(contract.end)}. ${deal ? `También tenemos abierto "${deal.title}".` : 'Nos gustaría saber si queréis seguir.'}`
    : `Hace tiempo que no hablamos y quería saber cómo va todo. ${deal ? `Dejamos pendiente "${deal.title}". ¿Sigue siendo buen momento?` : '¿Hay algo en lo que os podamos ayudar ahora?'}`
  return { to, body: `Hola, ${to.split(' ')[0]}:\n\n${middle}\n\n¿Te va bien una llamada de 20 minutos esta semana?\n\nUn saludo,\n${meName}` }
}
