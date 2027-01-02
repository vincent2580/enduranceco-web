/** Cambios simulados de la demo, guardados aparte y aplicados encima de los datos de partida. Sin React: se puede probar solo. */
import { mentionsIn, TODAY, toDay } from '@/data/build'
import { masDias } from '@/data/facturacion'
import type { Absence, ActivityKind, CalendarItem, Contact, Contract, Dataset, Expense, Invoice, Org, Project, Shift, Message, RecordType, AsistenteHistoryItem, Task } from '@/data/types'
import { fmtDay } from '@/lib/format'
import { conPrivados } from './agenda'
import { type Estado, estado, mezclar } from './tareas'

export interface LogEntry {
  id: string
  at: string
  personId: string
  kind: ActivityKind
  text: string
  projectId?: string
  orgId?: string
}
export interface Answer {
  answer: 'go' | 'no'
  at: string
  byId: string
  /** Qué ha cambiado en los datos. */
  result?: string
}
export interface Overlay {
  sent: Message[]
  extraTasks: Task[]
  extraContacts: Contact[]
  /** Clave "deal:d-meseta". Los campos con punto ("nextMilestone.date") cambian un valor interior. */
  patches: Record<string, Record<string, unknown>>
  /** Casillas de la lista de una tarea: índices cambiados respecto a los datos de partida. */
  checks: Record<string, Record<number, boolean>>
  messageLinks: Record<string, { linkedProjectId?: string; linkedTaskId?: string }>
  proposals: Record<string, { result: 'aceptada' | 'rechazada'; at: string; byId: string }>
  decisions: Record<string, Answer>
  /** Ayudas: personas que han cambiado su estado (true = ayudo, false = ya no). */
  helpers: Record<string, Record<string, boolean>>
  asks: string[]
  /** Ayudas que una decisión ha dejado sin sentido. */
  helpDone: string[]
  /** Canales públicos a los que se ha unido alguien al escribir: canal → personas. */
  joined: Record<string, string[]>
  drafts: Record<string, 'aprobado' | 'descartado'>
  blocks: string[]
  /** Tareas y acciones creadas o cambiadas. Falta mientras no se toca nada: valen las de partida. */
  acciones?: Estado
  /** Leads convertidos en la demo: cliente, proyecto y contrato nuevos. */
  orgs?: Org[]
  projects?: Project[]
  contracts?: Contract[]
  invoices?: Invoice[]
  /** Factura → día en que se cobró, o null si vuelve a estar pendiente. */
  paid?: Record<string, string | null>
  expenses?: Expense[]
  /** Modelos de impuestos marcados como presentados: "303-2026-4". */
  filed?: string[]
  /** Ausencias tal como quedan tras añadir o quitar alguna, y horarios cambiados. */
  absences?: Absence[]
  shifts?: Record<string, Shift[]>
  /** Tareas pospuestas desde «Realizar tarea»: hasta cuándo y en qué orden. Van al final de la lista. */
  luego?: Record<string, { at: string; seq: number }>
  readAt: Record<string, Record<string, string>>
  log: LogEntry[]
}
export const emptyOverlay = (): Overlay => ({
  sent: [], extraTasks: [], extraContacts: [], patches: {}, checks: {}, messageLinks: {}, proposals: {}, decisions: {}, helpers: {},
  asks: [], helpDone: [], joined: {}, drafts: {}, blocks: [], readAt: {}, log: [],
})

const HOY = toDay(TODAY)
/** Primer día laborable después de una ausencia. */
const vuelta = (to: string) => { let d = masDias(to, 1); while ([0, 6].includes(new Date(`${d}T12:00`).getDay())) d = masDias(d, 1); return d }

function withPatch<T extends { id: string }>(type: RecordType, rows: T[], patches: Overlay['patches']): T[] {
  return rows.map((row) => {
    const p = patches[`${type}:${row.id}`]
    if (!p) return row
    const next = { ...row } as Record<string, unknown>
    for (const [field, value] of Object.entries(p)) {
      const [head, tail] = field.split('.')
      next[head] = tail ? { ...(next[head] as object), [tail]: value } : value
    }
    return next as T
  })
}

/** Datos que ven las pantallas: los de partida más todo lo que la persona ha hecho en la demo. */
export function applyOverlay(base: Dataset, o: Overlay): Dataset {
  const tasks = withPatch('task', [...o.extraTasks, ...base.tasks], o.patches).map((t) => {
    const c = o.checks[t.id]
    return c ? { ...t, checklist: t.checklist.map((x, i) => (i in c ? { ...x, done: c[i] } : x)) } : t
  })
  const link = (m: Message): Message => (o.messageLinks[m.id] ? { ...m, ...o.messageLinks[m.id] } : m)
  const messages = [...base.messages, ...o.sent.filter((m) => !m.threadOf)].map((m) => ({
    ...link(m),
    replies: [...m.replies, ...o.sent.filter((s) => s.threadOf === m.id)].map(link),
  }))
  const blockItems: CalendarItem[] = base.focusSuggestions
    .filter((b) => o.blocks.includes(b.id))
    .map((b) => ({ id: `foco-${b.id}`, title: 'Tiempo protegido', start: b.start, end: b.end, weekday: b.weekday, kind: 'foco', attendeeIds: [b.personId], place: 'Slack en silencio' }))
  const resolved = base.proposals.filter((p) => o.proposals[p.id])
  const history: AsistenteHistoryItem[] = resolved.map((p) => ({ id: `h-${p.id}`, at: o.proposals[p.id].at, text: p.title, byId: o.proposals[p.id].byId, source: p.evidence[0].source, result: o.proposals[p.id].result }))
  const invoices = [...(o.invoices ?? []), ...base.invoices].map((f) => (o.paid && f.id in o.paid ? { ...f, paidOn: o.paid[f.id] } : f))
  const absences = o.absences ?? base.absences
  return {
    ...base,
    luego: o.luego,
    focus: o.luego ? Object.fromEntries(Object.entries(base.focus).map(([who, ids]) => [who, [...ids.filter((id) => !o.luego![id]), ...ids.filter((id) => o.luego![id])]])) : base.focus,
    tasks,
    invoices,
    expenses: [...(o.expenses ?? []), ...base.expenses],
    filed: o.filed ?? [],
    absences,
    shifts: { ...base.shifts, ...o.shifts },
    // Quién está fuera sale siempre de las ausencias.
    people: base.people.map((p) => {
      const a = absences.find((x) => x.personId === p.id && x.from <= HOY && x.to >= HOY)
      if (!a) return p.availability === 'disponible' ? p : { ...p, availability: 'disponible' as const, availabilityNote: undefined }
      return { ...p, availability: a.kind === 'vacaciones' ? ('vacaciones' as const) : ('ausente' as const), availabilityNote: `Vuelve ${fmtDay(vuelta(a.to))}` }
    }),
    messages,
    channels: base.channels.map((c) => (o.joined[c.id] ? { ...c, memberIds: [...new Set([...c.memberIds, ...o.joined[c.id]])] } : c)),
    deals: withPatch('deal', base.deals, o.patches),
    contracts: withPatch('contract', [...(o.contracts ?? []), ...base.contracts], o.patches).map((k) => { const mine = o.invoices?.filter((f) => f.contractId === k.id); return mine?.length ? { ...k, invoiced: k.invoiced + mine.reduce((n, f) => n + f.base, 0) } : k }),
    projects: withPatch('project', [...(o.projects ?? []), ...base.projects], o.patches),
    orgs: withPatch('org', [...base.orgs, ...(o.orgs ?? [])], o.patches),
    contacts: [...base.contacts, ...o.extraContacts],
    ...mezclar(base, tasks, [...base.calendar, ...blockItems], estado(o, base.skin)),
    decisions: base.decisions.filter((d) => !o.decisions[d.id]),
    proposals: base.proposals.filter((p) => !o.proposals[p.id]),
    asistenteHistory: [...history, ...base.asistenteHistory].sort((a, b) => b.at.localeCompare(a.at)),
    asks: base.asks.filter((a) => !o.asks.includes(a.id)),
    drafts: base.drafts.filter((d) => !o.drafts[d.id]),
    help: base.help.filter((h) => !o.helpDone.includes(h.id)).map((h) => {
      const c = o.helpers[h.id]
      if (!c) return h
      const kept = h.helperIds.filter((id) => c[id] !== false)
      return { ...h, helperIds: [...kept, ...Object.keys(c).filter((id) => c[id] && !kept.includes(id))] }
    }),
    activity: [...o.log.map((l) => ({ id: l.id, at: l.at, actorId: l.personId, kind: l.kind, text: l.text, projectId: l.projectId, orgId: l.orgId })), ...base.activity]
      .sort((a, b) => b.at.localeCompare(a.at)),
  }
}

/** Lo que ve una persona en Slack: los canales públicos y los privados de los que es miembro. */
export function forPerson(all: Dataset, personId: string): Dataset {
  const ds = conPrivados(all, personId)
  const hidden = new Set(ds.channels.filter((c) => c.private && !c.memberIds.includes(personId)).map((c) => c.id))
  return hidden.size ? { ...ds, channels: ds.channels.filter((c) => !hidden.has(c.id)), messages: ds.messages.filter((m) => !hidden.has(m.channelId)) } : ds
}

/** Siguiente clave libre de un proyecto: "PEC-18". */
export const nextTaskId = (ds: Dataset, projectId: string): string => {
  const key = ds.projects.find((p) => p.id === projectId)!.key
  const max = Math.max(0, ...ds.tasks.filter((t) => t.id.startsWith(`${key}-`)).map((t) => Number(t.id.slice(key.length + 1))))
  return `${key}-${max + 1}`
}

/** Mensaje simulado, siempre "vía el asistente a nombre de" la persona. */
export const newMessage = (id: string, channelId: string, authorId: string, text: string, threadOf?: string): Message => ({
  id, channelId, authorId, at: new Date().toISOString(), text, mentions: mentionsIn(text), replies: [], viaAsistente: true, threadOf,
})
