/** Cálculos sobre los datos. Las cifras de todas las pantallas salen de aquí, para que siempre coincidan. */
import { NOW, toDay, WEEKDAY } from '@/data/build'
import type {
  ActivityEvent, Ask, CalendarItem, Channel, Contract, Dataset, Deal, Decision, Draft, Message, Org, Person, Project, StageId, Task, TimeKind,
} from '@/data/types'
import { OPEN_STAGES, STAGES, TIME_KINDS, WEEKDAYS_SHORT } from './constants'
import { daysFromToday, fmtMoney, plural } from './format'

const by = <T extends { id: string }>(rows: T[], id: string | null | undefined): T | undefined => (id ? rows.find((r) => r.id === id) : undefined)
export const personOf = (ds: Dataset, id: string | null | undefined): Person | undefined => by(ds.people, id)
export const projectOf = (ds: Dataset, id: string | null | undefined): Project | undefined => by(ds.projects, id)
export const orgOf = (ds: Dataset, id: string | null | undefined): Org | undefined => by(ds.orgs, id)
export const taskOf = (ds: Dataset, id: string | null | undefined): Task | undefined => by(ds.tasks, id)
export const channelOf = (ds: Dataset, id: string | null | undefined): Channel | undefined => by(ds.channels, id)
/** Quién lleva algo: una o varias personas. La primera es la principal. */
export const ownersOf = (x: { ownerId: string; ownerIds?: string[] }): string[] => (x.ownerIds?.length ? x.ownerIds : [x.ownerId])
export const ownerNames = (ds: Dataset, x: { ownerId: string; ownerIds?: string[] }): string[] => ownersOf(x).map((id) => personOf(ds, id)?.name ?? '')
/** Proyectos de clientes y propios, sin las bolsas de tareas internas. */
export const realProjects = (ds: Dataset): Project[] => ds.projects.filter((p) => !p.interno)
/** Es cliente quien ya tiene un proyecto. El resto son leads. */
export const isClient = (ds: Dataset, orgId: string | null | undefined): boolean => ds.projects.some((p) => p.orgId === orgId)
/** Personas sin el asistente. */
export const team = (ds: Dataset): Person[] => ds.people.filter((p) => !p.isAgent)
/** De quién es la Cabina: una persona, o los dos socios en Endurance. */
export const directors = (ds: Dataset): Person[] => ds.directorIds.map((id) => personOf(ds, id)!)

// --- Hoy -------------------------------------------------------------------------------------------------------------
/** Los 3 de hoy, en orden. Incluye las hechas (para tacharlas). */
export const focusTasks = (ds: Dataset, personId: string): Task[] => (ds.focus[personId] ?? []).map((id) => taskOf(ds, id)).filter((t): t is Task => !!t)
export const openTasks = (ds: Dataset, personId: string): Task[] =>
  ds.tasks.filter((t) => t.assigneeId === personId && t.status !== 'done').sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'))
/** Reuniones del día de trabajo que enseña la demo (hoy, o el lunes si es fin de semana). */
export const todayMeetings = (ds: Dataset, personId: string): CalendarItem[] => weekMeetings(ds, personId).filter((c) => c.weekday === WEEKDAY)
export const weekMeetings = (ds: Dataset, personId: string): CalendarItem[] =>
  ds.calendar.filter((c) => c.weekday >= 0 && c.attendeeIds.includes(personId)).sort((a, b) => a.start.localeCompare(b.start))
export const isPast = (iso: string): boolean => new Date(iso).getTime() < NOW.getTime()
export const asksFor = (ds: Dataset, personId: string): Ask[] => ds.asks.filter((a) => a.toId === personId).sort((a, b) => a.since.localeCompare(b.since))
export const draftsFor = (ds: Dataset, personId: string): Draft[] => ds.drafts.filter((d) => d.forId === personId).sort((a, b) => b.readyAt.localeCompare(a.readyAt))

// --- Slack -----------------------------------------------------------------------------------------------------------
export const channelMessages = (ds: Dataset, channelId: string): Message[] =>
  ds.messages.filter((m) => m.channelId === channelId).sort((a, b) => a.at.localeCompare(b.at))
/** Mensajes (y respuestas) que nombran a la persona, del más nuevo al más antiguo. */
export const mentionsOf = (ds: Dataset, personId: string): Message[] =>
  ds.messages.flatMap((m) => [m, ...m.replies]).filter((m) => m.mentions.includes(personId)).sort((a, b) => b.at.localeCompare(a.at))
export const myChannels = (ds: Dataset, personId: string): Channel[] => ds.channels.filter((c) => c.memberIds.includes(personId))
/** Mensajes de hoy que la persona no ha escrito y no ha abierto. `readAt` = `useHub().readAt`. */
export const unreadCount = (ds: Dataset, channelId: string, personId: string, readAt: Record<string, string>): number =>
  channelMessages(ds, channelId).filter((m) => m.authorId !== personId && daysFromToday(m.at) === 0 && m.at > (readAt[channelId] ?? '')).length

// --- Proyectos -------------------------------------------------------------------------------------------------------
export const projectTasks = (ds: Dataset, projectId: string): Task[] => ds.tasks.filter((t) => t.projectId === projectId)
export const projectActivity = (ds: Dataset, projectId: string): ActivityEvent[] => ds.activity.filter((a) => a.projectId === projectId)
/** Decisiones de dirección aún abiertas de un proyecto. `ds.decisions` ya no trae las contestadas. */
export const projectDecisions = (ds: Dataset, projectId: string): Decision[] => ds.decisions.filter((d) => d.projectId === projectId)
export const recentActivity = (ds: Dataset, sinceDays = 1): ActivityEvent[] => ds.activity.filter((a) => daysFromToday(a.at) >= -sinceDays)

// --- Clientes y dinero -----------------------------------------------------------------------------------------------
export const orgDeals = (ds: Dataset, orgId: string): Deal[] => ds.deals.filter((d) => d.orgId === orgId)
export const orgContracts = (ds: Dataset, orgId: string): Contract[] => ds.contracts.filter((c) => c.orgId === orgId)
export const pipelineByStage = (ds: Dataset): { stage: StageId; label: string; deals: Deal[]; total: number }[] =>
  STAGES.map((s) => {
    const deals = ds.deals.filter((d) => d.stage === s.id)
    return { stage: s.id, label: s.label, deals, total: deals.reduce((n, d) => n + d.value, 0) }
  })
export const contractsEndingSoon = (ds: Dataset, days = 60): Contract[] =>
  ds.contracts.filter((c) => daysFromToday(c.end) >= 0 && daysFromToday(c.end) <= days).sort((a, b) => a.end.localeCompare(b.end))
export const orgsWithoutContact = (ds: Dataset, days = 30): Org[] =>
  ds.orgs.filter((o) => -daysFromToday(o.lastContact) > days).sort((a, b) => a.lastContact.localeCompare(b.lastContact))
/** Contratado = suma de contratos en vigor. En negociación = negocios abiertos. Facturado = facturado de esos contratos. */
export const money = (ds: Dataset) => ({
  contracted: ds.contracts.reduce((n, c) => n + c.ceiling, 0),
  invoiced: ds.contracts.reduce((n, c) => n + c.invoiced, 0),
  pipeline: ds.deals.filter((d) => OPEN_STAGES.includes(d.stage)).reduce((n, d) => n + d.value, 0),
  byMonth: Array.from({ length: 6 }, (_, i) => {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() - 5 + i, 1), key = toDay(d).slice(0, 7)
    return { month: new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(d), value: ds.invoices.filter((f) => f.date.startsWith(key)).reduce((n, f) => n + f.base, 0) }
  }),
})

// --- Tiempo de dirección ----------------------------------------------------------------------------------------------
/** Horas de una persona de dirección por día y tipo. `real` es null en los días que no han llegado. */
export const weekTime = (ds: Dataset, personId: string) =>
  WEEKDAYS_SHORT.map((label, weekday) => {
    const rows = ds.time.filter((t) => t.personId === personId && t.weekday === weekday)
    const sum = (kind: TimeKind, key: 'planH' | 'realH') => rows.filter((r) => r.kind === kind).reduce((n, r) => n + r[key], 0)
    const pack = (key: 'planH' | 'realH') => Object.fromEntries(TIME_KINDS.map((k) => [k, sum(k, key)])) as Record<TimeKind, number>
    return { weekday, label, isToday: weekday === WEEKDAY, plan: pack('planH'), real: weekday <= WEEKDAY ? pack('realH') : null }
  })
/** Horas por proyecto hasta hoy (plan y real de los mismos días). `projectId` null = sin proyecto. */
export const timeByProject = (ds: Dataset, personId: string): { projectId: string | null; name: string; planH: number; realH: number }[] => {
  const out = new Map<string | null, { planH: number; realH: number }>()
  for (const t of ds.time.filter((x) => x.personId === personId && x.weekday <= WEEKDAY)) {
    const cur = out.get(t.projectId) ?? { planH: 0, realH: 0 }
    out.set(t.projectId, { planH: cur.planH + t.planH, realH: cur.realH + t.realH })
  }
  return [...out].map(([projectId, v]) => ({ projectId, name: projectOf(ds, projectId)?.name ?? 'Sin proyecto', ...v })).sort((a, b) => b.realH - a.realH)
}

/** "Resumen de la mañana": lo que el asistente enviaría a Slack a las 08:00. Se calcula con los datos, nunca a mano. Sin `withMoney`, no dice importes. */
export const morningBrief = (ds: Dataset, personId: string, withMoney: boolean): string[] => {
  const meetings = todayMeetings(ds, personId)
  const clients = meetings.filter((m) => m.kind === 'cliente')
  const risk = ds.projects.filter((p) => p.health === 'rojo')
  const ending = contractsEndingSoon(ds)[0]
  const oldest = [...ds.decisions].sort((a, b) => a.since.localeCompare(b.since))[0]
  return [
    `${plural(ds.decisions.length, 'decisión espera', 'decisiones esperan')} por ti.${oldest ? ` La más antigua: ${oldest.code}.` : ''}`,
    `${plural(meetings.length, 'reunión', 'reuniones')} hoy${clients.length ? `, ${clients.length} con clientes` : ''}.`,
    risk.length ? `En riesgo: ${risk.map((p) => p.name).join(', ')}.` : 'Ningún proyecto en riesgo.',
    ...(ending ? [`Contrato que acaba antes: ${orgOf(ds, ending.orgId)?.name}, en ${plural(daysFromToday(ending.end), 'día')}.`] : []),
    ...(withMoney ? [`En negociación: ${fmtMoney(money(ds).pipeline)}.`] : []),
  ]
}
