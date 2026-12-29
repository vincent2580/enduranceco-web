/** Ayudas para escribir los datos: fechas relativas a hoy y constructores cortos. */
import type {
  ActivityEvent, ActivityKind, Ask, CalendarItem, CalendarKind, ChecklistItem, Contact, Contract, Day, Deal,
  FocusSuggestion, ISO, Message, Org, Source, SourceKind, StageId, Task, TaskStatus, TimeEntry, TimeKind, TouchPoint,
} from './types'

declare global {
  // Solo para las pruebas: fija el "ahora".
  var __HUB_NOW__: string | undefined
}
export const NOW: Date = globalThis.__HUB_NOW__ ? new Date(globalThis.__HUB_NOW__) : new Date()

const pad = (n: number) => String(n).padStart(2, '0')
export const toDay = (d: Date): Day => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
/** Festivos nacionales de fecha fija (MM-DD). Ese día no hay reuniones, hitos ni contactos. */
const HOLIDAYS = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25']
const isHoliday = (d: Date) => HOLIDAYS.includes(toDay(d).slice(5))
export const esFestivo = (d: Day) => HOLIDAYS.includes(d.slice(5))
const isOff = (d: Date) => d.getDay() === 0 || d.getDay() === 6 || isHoliday(d)

/** Hoy real a las 00:00. */
export const TODAY = midnight(NOW)
/** Día de trabajo que enseña la demo: hoy, o el siguiente laborable si es fin de semana o festivo. */
export const WORKDAY = (() => {
  let d = TODAY
  while (isOff(d)) d = addDays(d, 1)
  return d
})()
/** 0 = lunes … 4 = viernes. */
export const WEEKDAY = WORKDAY.getDay() - 1

function workOffset(off: number): Date {
  let d = off >= 0 ? WORKDAY : TODAY
  let left = Math.abs(off)
  while (left > 0) {
    d = addDays(d, off > 0 ? 1 : -1)
    if (!isOff(d)) left--
  }
  return d
}
/** Día laborable a `off` días laborables de hoy (0 = hoy). Para vencimientos e hitos. */
export const wd = (off: number): Day => toDay(workOffset(off))
/** Último día laborable antes de hoy. */
export const LAST_WORKDAY = workOffset(-1)
/**
 * Días naturales hacia atrás, en días laborables (7 naturales = 5 laborables). Todo el pasado de la demo se cuenta en días
 * laborables: por eso un mismo hecho sale con la misma fecha en el proyecto, el cliente, Slack y las fuentes.
 */
const toWork = (days: number) => Math.max(1, Math.round((days * 5) / 7))
/** Día a unos `off` días naturales de hoy, siempre laborable. Para contratos e historia. */
export const day = (off: number): Day => {
  if (off < 0) return wd(-toWork(-off))
  let d = addDays(TODAY, off)
  while (off > 0 && isOff(d)) d = addDays(d, -1)
  return toDay(d)
}
const at11 = (d: Date): ISO => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 11).toISOString()
/** Momento a unos `days` días naturales hacia atrás, a las 11:00 de un día laborable. */
export const ago = (days: number): ISO => at11(workOffset(-toWork(days)))

/**
 * Momento pasado. `off` = días laborables hacia atrás (0 = hoy).
 * Lo de hoy se reparte entre las 08:00 y ahora, para que nunca aparezca nada "en el futuro".
 */
export function past(off: number, time: string): ISO {
  const [h, m] = time.split(':').map(Number)
  const mins = h * 60 + m
  if (off < 0) {
    const d = workOffset(off)
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).toISOString()
  }
  const end = NOW.getTime() - 3 * 60000
  const eight = TODAY.getTime() + 8 * 3600000
  if (NOW.getHours() >= 19) return new Date(TODAY.getTime() + mins * 60000).toISOString()
  const start = end - eight > 25 * 60000 ? eight : end - 90 * 60000
  const share = Math.min(1, Math.max(0, (mins - 480) / (19 * 60 - 480)))
  return new Date(start + (end - start) * share).toISOString()
}

/** Momento de la semana laboral en curso. */
export function inWeek(weekday: number, time: string, plusMin = 0): ISO {
  const [h, m] = time.split(':').map(Number)
  const d = addDays(WORKDAY, weekday - WEEKDAY)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m + plusMin).toISOString()
}

const weekDate = (weekday: number) => addDays(WORKDAY, weekday - WEEKDAY)
/** true si ese día de la semana que enseña la demo es festivo. */
export const isFree = (weekday: number): boolean => isHoliday(weekDate(weekday))
/** Día de una reunión de la agenda (0 = lunes). null si ya ha pasado o si es festivo. */
export const meetingDay = (weekday: number): Day | null => (isFree(weekday) || weekday < WEEKDAY ? null : toDay(weekDate(weekday)))
/** Próximo hito: el primero de la lista que no ha pasado. Los que son una reunión toman su fecha de la agenda con meetingDay(). */
export const nextOf = (...rows: [title: string, date: Day | null][]): { title: string; date: Day } => {
  const [title, date] = rows.find(([, d]) => d !== null)!
  return { title, date: date! }
}
/** Para peticiones y borradores ligados a una reunión de la semana: false cuando esa reunión ya ha terminado. */
export const isBefore = (weekday: number, end: string): boolean => NOW.getTime() < new Date(inWeek(weekday, end)).getTime()

const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
/** Día en texto corto: "7 ene". */
export const say = (d: Day): string => `${Number(d.slice(8))} ${MES[Number(d.slice(5, 7)) - 1]}`
const PREFIX: Record<SourceKind, string> = {
  correo: 'correo del', reunion: 'reunión del', slack: 'mensaje en', jira: 'Jira, tarea', calendario: 'calendario del',
  documento: 'documento del', crm: 'CRM, ficha del', manual: 'escrito a mano el',
}
const shortDate = (d: Date) => {
  const diff = Math.round((TODAY.getTime() - d.getTime()) / 86400000)
  return diff > 0 && diff < 6 ? DOW[d.getDay()] : `${d.getDate()} ${MES[d.getMonth()]}`
}
/** Fuente: src('correo', -3) → "correo del jueves"; src('slack', '#ventas') → "mensaje en #ventas". */
export function src(kind: SourceKind, when: number | string): Source {
  if (typeof when === 'string') return { kind, label: `${PREFIX[kind]} ${when}` }
  const d = workOffset(when)
  return { kind, label: `${PREFIX[kind]} ${shortDate(d)}`, on: toDay(d) }
}

type TaskRow = [
  id: string, title: string, projectId: string, assigneeId: string, status: TaskStatus, due: number | null,
  priority: Task['priority'], estimateMin: number, checklist?: string[], source?: Source,
]
/** Checklist: "x " delante = hecho. `due` en días laborables desde hoy. */
export const tasks = (rows: TaskRow[]): Task[] =>
  rows.map(([id, title, projectId, assigneeId, status, due, priority, estimateMin, list = [], source]) => ({
    id, title, projectId, assigneeId, status, due: due === null ? null : wd(due), priority, estimateMin,
    checklist: list.map((t): ChecklistItem => (t.startsWith('x ') ? { text: t.slice(2), done: true } : { text: t, done: status === 'done' })),
    ...(source ? { source } : {}),
  }))

type AskRow = [toId: string, fromId: string, kind: Ask['kind'], text: string, off: number, time: string, projectId?: string, orgId?: string, pending?: boolean]
/** `pending` false: la reunión para la que se pedía ya ha terminado, así que la petición no sale. */
export const asks = (rows: AskRow[]): Ask[] =>
  rows.flatMap(([toId, fromId, kind, text, off, t, projectId, orgId, pending = true], i) => (pending ? [{ id: `ask-${i + 1}`, toId, fromId, kind, text, since: past(off, t), projectId, orgId }] : []))

type CalRow = [
  weekday: number, start: string, min: number, title: string, kind: CalendarKind, attendees: string, place: string,
  extra?: { projectId?: string; orgId?: string; prep?: string },
]
export const calendar = (rows: CalRow[]): CalendarItem[] =>
  rows
    .map(([weekday, start, min, title, kind, who, place, extra], i) => ({
      id: `cal-${i + 1}`, weekday, title, kind, place, start: inWeek(weekday, start), end: inWeek(weekday, start, min),
      attendeeIds: who.split(' '), ...extra,
    }))
    .filter((c) => !isFree(c.weekday))
/** La reunión diaria, de lunes a viernes. */
export const daily = (title: string, start: string, who: string, place: string): CalRow[] =>
  [0, 1, 2, 3, 4].map((d): CalRow => [d, start, 15, title, 'interna', who, place])

type TimeRow = [weekday: number, kind: TimeKind, projectId: string | null, planH: number, realH: number]
export const time = (personId: string, rows: TimeRow[]): TimeEntry[] =>
  rows.map(([weekday, kind, projectId, planH, realH]) => ({ personId, weekday, kind, projectId, planH, realH })).filter((t) => !isFree(t.weekday))

export const blocks = (personId: string, rows: [weekday: number, start: string, min: number, reason: string, taskId?: string][]): FocusSuggestion[] =>
  rows
    .map(([weekday, start, min, reason, taskId], i) => ({
      id: `bloque-${personId}-${i + 1}`, personId, weekday, start: inWeek(weekday, start), end: inWeek(weekday, start, min), reason, taskId,
    }))
    .filter((b) => !isFree(b.weekday))

type ActRow = [off: number, time: string, actorId: string, kind: ActivityKind, text: string, projectId?: string, orgId?: string]
export const activity = (rows: ActRow[]): ActivityEvent[] =>
  rows
    .map(([off, t, actorId, kind, text, projectId, orgId], i) => ({ id: `act-${i + 1}`, at: past(off, t), actorId, kind, text, projectId, orgId }))
    .sort((a, b) => b.at.localeCompare(a.at))

export const mentionsIn = (text: string): string[] => [...new Set([...text.matchAll(/@\{([\w-]+)\}/g)].map((m) => m[1]))]

type MsgRow = [
  off: number, time: string, authorId: string, text: string,
  extra?: { replies?: MsgRow[]; reply?: string; reactions?: [string, number][]; projectId?: string; taskId?: string },
]
/** Mensajes de un canal, del más antiguo al más nuevo. */
export const chat = (channelId: string, rows: MsgRow[]): Message[] => {
  const one = ([off, t, authorId, text, x]: MsgRow, id: string, threadOf?: string): Message => ({
    id, channelId, authorId, at: past(off, t), text, mentions: mentionsIn(text), threadOf,
    replies: (x?.replies ?? []).map((r, i) => one(r, `${id}-r${i + 1}`, id)),
    reactions: x?.reactions?.map(([label, count]) => ({ label, count })),
    suggestedReply: x?.reply, linkedProjectId: x?.projectId, linkedTaskId: x?.taskId,
  })
  return rows.map((r, i) => one(r, `${channelId}-m${i + 1}`))
}

/** `lastContact` sale siempre de la historia: así nunca se contradicen. */
export const withLastContact = (orgs: Omit<Org, 'lastContact'>[], touchpoints: TouchPoint[]): Org[] =>
  orgs.map((o) => ({ ...o, lastContact: touchpoints.filter((t) => t.orgId === o.id).map((t) => t.at).sort().at(-1) ?? ago(999) }))

/** Contactos de una organización. El primero es el principal. Correos siempre en .example (no existen). */
export const contacts = (orgId: string, domain: string, rows: [name: string, role: string, source: Source][]): Contact[] =>
  rows.map(([name, role, source], i) => {
    const user = name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').split(' ').join('.')
    return { id: `${orgId}-c${i + 1}`, orgId, name, role, email: `${user}@${domain}.example`, main: i === 0, source }
  })

type DealRow = [
  id: string, title: string, orgId: string, stage: StageId, value: number, ownerId: string, nextStep: string,
  close: number, updatedAgo: number, source: Source, lostReason?: string,
]
/** `close` en días naturales desde hoy; `updatedAgo` en días naturales hacia atrás. */
export const deals = (rows: DealRow[]): Omit<Deal, 'service'>[] =>
  rows.map(([id, title, orgId, stage, value, ownerId, nextStep, close, upd, source, lostReason]) => ({
    id, title, orgId, stage, value, ownerId, nextStep, closeDate: day(close), updatedAt: ago(upd), source, ...(lostReason ? { lostReason } : {}),
  }))

type ContractRow = [id: string, orgId: string, projectId: string | undefined, title: string, start: number, end: number, ceiling: number, invoiced: number, source: Source]
export const contracts = (rows: ContractRow[]): Contract[] =>
  rows.map(([id, orgId, projectId, title, start, end, ceiling, invoiced, source]) => ({ id, orgId, projectId, title, start: day(start), end: day(end), ceiling, invoiced, source }))

type TouchRow = [off: number, kind: TouchPoint['kind'], personId: string, title: string, summary: string]
const TOUCH_SOURCE: Record<TouchPoint['kind'], SourceKind> = { reunion: 'reunion', correo: 'correo', slack: 'slack', llamada: 'manual', nota: 'manual' }
/**
 * Historia de una organización. `off` en días laborables hacia atrás (-2), igual que src() y past(): un correo citado como
 * fuente con src('correo', -2) es este mismo correo. check-data lo comprueba.
 */
export const touches = (orgId: string, rows: TouchRow[]): TouchPoint[] =>
  rows.map(([off, kind, personId, title, summary], i) => {
    const source = kind === 'slack' ? { kind: 'slack' as const, label: 'mensaje en Slack' } : src(TOUCH_SOURCE[kind], off)
    return { id: `${orgId}-t${i + 1}`, orgId, at: at11(workOffset(off)), kind, title, summary, personId, source }
  })
