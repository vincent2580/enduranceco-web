/** Tipos de todos los datos de la maqueta. Todo es inventado; las fechas se calculan desde hoy (ver build.ts). */

import type { Item } from '@/state/tareas'

export type SkinId = 'endurance' | 'generico'
/** Módulos que se pueden apagar en Ajustes. Lo demás es "core" y está siempre. */
export type ModuleKey = 'direccion' | 'calendario' | 'slack' | 'clientes' | 'leads' | 'trafico' | 'facturacion' | 'asistente'

/** Fecha y hora ISO completa. */
export type ISO = string
/** Solo día: AAAA-MM-DD (hora local). */
export type Day = string

export type SourceKind = 'correo' | 'reunion' | 'slack' | 'jira' | 'calendario' | 'documento' | 'crm' | 'manual'
/** De dónde viene un dato. `label` ya está listo para pantalla: "reunión del lunes". */
export interface Source {
  kind: SourceKind
  label: string
  /** Día del hecho, cuando la fuente tiene fecha. check-data comprueba que coincide con la historia. */
  on?: Day
}

export interface Goal {
  text: string
  done: boolean
}

export interface Person {
  id: string
  name: string
  role: string
  initials: string
  /** Color del avatar (hex). */
  color: string
  availability: 'disponible' | 'vacaciones' | 'ausente'
  /** "Vuelve el lunes". Solo si no está disponible. */
  availabilityNote?: string
  /** En qué está ahora, una línea. */
  now: string
  nowProjectId?: string
  /** Los 3 objetivos de la semana. */
  goals: Goal[]
  /** true solo para el asistente. */
  isAgent?: boolean
}

export type ProjectStatus = 'por_empezar' | 'activo' | 'en_pausa' | 'cerrando' | 'terminado'
/** Id de una oferta: charla, taller, consultoria, crm, curso o una creada en la demo. Todo proyecto, oportunidad y factura es de una. */
export type Servicio = string
export type Health = 'verde' | 'ambar' | 'rojo'

export interface ProjectDecision {
  date: Day
  text: string
  byId: string
}
export interface HistoryItem {
  date: Day
  text: string
}
export interface ProjectDocument {
  title: string
  kind: 'documento' | 'hoja' | 'presentación' | 'diseño' | 'acta' | 'enlace'
  updated: Day
  byId: string
}
export interface Project {
  id: string
  /** Prefijo de sus tareas en Jira (inventado). */
  key: string
  name: string
  /** null = proyecto interno. */
  orgId: string | null
  /** Responsable principal. Si hay varios, están todos en `ownerIds` y este es el primero. */
  ownerId: string
  ownerIds?: string[]
  service: Servicio
  /** Bolsa de tareas propias: no sale en «Proyectos». */
  interno?: boolean
  memberIds: string[]
  status: ProjectStatus
  health: Health
  healthNote: string
  summary: string
  /** 0 a 100. */
  progress: number
  nextMilestone: { title: string; date: Day }
  /** Preguntas abiertas del proyecto (además de las decisiones de dirección). */
  openQuestions: string[]
  channelId: string | null
  startHere: {
    purpose: string
    decisions: ProjectDecision[]
    history: HistoryItem[]
    nextSteps: string[]
    documents: ProjectDocument[]
    people: { personId: string; does: string }[]
  }
}

export type TaskStatus = 'todo' | 'doing' | 'done'
export interface ChecklistItem {
  text: string
  done: boolean
}
export interface Task {
  /** Clave visible: "PEC-14". */
  id: string
  title: string
  projectId: string
  assigneeId: string
  status: TaskStatus
  due: Day | null
  /** Hora elegida en el Calendario, «09:30». */
  time?: string
  notes?: string
  priority: 'alta' | 'media' | 'baja'
  estimateMin: number
  checklist: ChecklistItem[]
  /** De dónde salió la tarea, si no se escribió a mano. */
  source?: Source
}

/** "Espera de mí": algo que otra persona necesita de alguien. */
export interface Ask {
  id: string
  toId: string
  fromId: string
  kind: 'aprobar' | 'responder' | 'revisar'
  text: string
  since: ISO
  projectId?: string
  orgId?: string
}

export type CalendarKind = 'cliente' | 'interna' | 'foco' | 'personal'
export interface CalendarItem {
  id: string
  title: string
  start: ISO
  end: ISO
  /** 0 = lunes … 4 = viernes. */
  weekday: number
  kind: CalendarKind
  attendeeIds: string[]
  projectId?: string
  orgId?: string
  place: string
  /** Lo que conviene saber antes de entrar. */
  prep?: string
  /** Lo que se puede añadir desde el Calendario. */
  allDay?: boolean
  call?: boolean
  /** Correos de personas de fuera. */
  guests?: string[]
  /** Avisos, en minutos antes. */
  notify?: number[]
  /** Los demás solo ven «Ocupado». */
  private?: boolean
  ownerId?: string
  responses?: Record<string, 'si' | 'quiza' | 'no'>
  /** Igual en todos los de una repetición. */
  series?: string
}

/** Lo que cambia en los datos al contestar una decisión. */
export interface DecisionEffect {
  /** Una o dos frases: qué queda cambiado. Se lee en "Contestadas" y en el aviso. */
  result: string
  /** Campos que cambian. Con punto se cambia un valor interior: 'nextMilestone.date'. */
  set?: [type: RecordType, id: string, patch: Record<string, unknown>][]
  /** Tareas que quedan hechas, además de `taskId`. */
  done?: string[]
  /** Tarea nueva. */
  task?: Omit<Task, 'id'>
  /** Peticiones, borradores y ayudas que dejan de tener sentido. */
  asks?: string[]
  drafts?: string[]
  help?: string[]
}

/** Decisión que espera a dirección. */
export interface Decision {
  id: string
  /** "D1" */
  code: string
  question: string
  context: string
  /** Qué pasa si se dice GO: la opción recomendada. */
  recommended: string
  ifNo: string
  askedById: string
  since: ISO
  projectId?: string
  orgId?: string
  dealId?: string
  /** Tarea de dirección que queda hecha al contestar. */
  taskId?: string
  effects: { go: DecisionEffect; no: DecisionEffect }
}

export type HelpCategory = 'técnico' | 'revisión' | 'finanzas' | 'vídeo/marketing' | 'correos'
/** Fila del tablero "Le podemos ayudar". */
export interface HelpRow {
  id: string
  title: string
  detail: string
  category: HelpCategory
  since: ISO
  projectId?: string
  orgId?: string
  /** false = solo lo puede hacer dirección. */
  teamCan: boolean
  /** Lo que el asistente ya ha dejado hecho. */
  prepared?: string
  helperIds: string[]
}

export type TimeKind = 'reuniones' | 'foco' | 'revisión' | 'correo y Slack'
/** Horas de dirección en la semana. Sumar por día, por tipo o por proyecto da siempre el mismo total. */
export interface TimeEntry {
  personId: string
  weekday: number
  kind: TimeKind
  projectId: string | null
  planH: number
  /** Solo es válido hasta hoy: usar `weekTime()` de lib/selectors, que ya quita los días que no han pasado. */
  realH: number
}
/** Hueco que el asistente propone proteger para trabajar sin interrupciones. */
export interface FocusSuggestion {
  id: string
  /** De quién es el hueco. */
  personId: string
  weekday: number
  start: ISO
  end: ISO
  reason: string
  taskId?: string
}

export type ActivityKind = 'jira' | 'pr' | 'entrega' | 'asistente' | 'cliente' | 'decision'
export interface ActivityEvent {
  id: string
  at: ISO
  actorId: string
  kind: ActivityKind
  text: string
  projectId?: string
  orgId?: string
}

export interface Channel {
  id: string
  /** Sin almohadilla. */
  name: string
  topic: string
  memberIds: string[]
  /** Privado: solo lo ven sus miembros. Los demás canales son públicos, como en Slack. */
  private?: boolean
  projectId?: string
}
/** En `text`, una mención se escribe @{id-de-persona}. Usar <MessageText> para pintarla. */
export interface Message {
  id: string
  channelId: string
  authorId: string
  at: ISO
  text: string
  mentions: string[]
  replies: Message[]
  reactions?: { label: string; count: number }[]
  /** Id del mensaje padre, solo en respuestas. */
  threadOf?: string
  /** Mensaje simulado: "enviado vía el asistente a nombre de <persona>". */
  viaAsistente?: boolean
  linkedProjectId?: string
  linkedTaskId?: string
  /** Respuesta que el asistente propondría a este mensaje. */
  suggestedReply?: string
}

export interface Contact {
  id: string
  orgId: string
  name: string
  role: string
  email: string
  main?: boolean
  source: Source
}
export interface Org {
  id: string
  name: string
  sector: string
  city: string
  kind: 'cliente' | 'prospecto' | 'antiguo cliente'
  ownerId: string
  ownerIds?: string[]
  /** Lead del que viene, si llegó como persona interesada. */
  leadId?: string
  about: string
  lastContact: ISO
  /** Cada cuántos días conviene hablar. */
  contactEveryDays: number
  /** "De dónde viene cada dato". */
  facts: { label: string; value: string; source: Source }[]
}
export type StageId = 'nuevo' | 'cualificado' | 'propuesta' | 'negociacion' | 'ganado' | 'perdido'
export interface Deal {
  id: string
  title: string
  orgId: string
  stage: StageId
  /** Euros, inventado. */
  value: number
  service: Servicio
  ownerId: string
  ownerIds?: string[]
  nextStep: string
  closeDate: Day
  updatedAt: ISO
  source: Source
  lostReason?: string
}
export interface Contract {
  id: string
  orgId: string
  projectId?: string
  title: string
  start: Day
  end: Day
  /** Importe máximo, euros, inventado. */
  ceiling: number
  invoiced: number
  source: Source
}
export interface TouchPoint {
  id: string
  orgId: string
  at: ISO
  kind: 'reunion' | 'correo' | 'slack' | 'llamada' | 'nota'
  title: string
  summary: string
  personId: string
  source: Source
}

export type RecordType = 'deal' | 'org' | 'contract' | 'project' | 'task'
export interface ProposalChange {
  /** Nombre real del campo en el registro (se aplica al aceptar). */
  field: string
  label: string
  /** Textos de pantalla. */
  from: string
  to: string
  /** Valor que se guarda al aceptar. */
  value: string | number
  /** Tipo de control al editar. */
  input: 'texto' | 'importe' | 'fecha' | 'etapa'
}
/** Propuesta del asistente. Al aceptar: aplica `changes` a `target`, o crea `createTask` / `createContact`. */
export interface Proposal {
  id: string
  title: string
  why: string
  target: { type: RecordType; id: string }
  changes: ProposalChange[]
  createTask?: Omit<Task, 'id'>
  createContact?: Omit<Contact, 'id'>
  evidence: { quote: string; source: Source; at: ISO }[]
  confidence: 'alta' | 'media' | 'baja'
  forId: string
  createdAt: ISO
}
export interface AsistenteJob {
  id: string
  text: string
  /** 0 a 100. */
  progress: number
  startedAt: ISO
  forId: string
  projectId?: string
}
export interface AsistenteHistoryItem {
  id: string
  at: ISO
  text: string
  byId: string
  source: Source
  result: 'aceptada' | 'rechazada'
}
/** "el asistente ha preparado": borradores listos para revisar. */
export interface Draft {
  id: string
  forId: string
  kind: 'correo' | 'acta' | 'informe' | 'propuesta' | 'mensaje'
  title: string
  body: string
  to?: string
  projectId?: string
  orgId?: string
  readyAt: ISO
}

/** Factura emitida. Los importes, en euros. */
export interface Invoice {
  id: string
  number: string
  orgId: string | null
  client: string
  projectId?: string
  contractId?: string
  service: Servicio
  concept: string
  date: Day
  due: Day
  base: number
  vat: number
  paidOn: Day | null
}
export type ExpenseCategory = 'Nóminas' | 'Seguridad Social' | 'Alquiler' | 'Programas' | 'Publicidad' | 'Viajes' | 'Gestoría' | 'Material'
export interface Expense {
  id: string
  date: Day
  concept: string
  provider: string
  category: ExpenseCategory
  base: number
  vat: number
  /** IRPF que se retiene y se ingresa en Hacienda: nóminas y alquiler. */
  withheld: number
}
export type AbsenceKind = 'vacaciones' | 'baja' | 'permiso'
export interface Absence {
  id: string
  personId: string
  kind: AbsenceKind
  from: Day
  to: Day
}
/** Tramos de un día: [['09:00', '14:00'], ['15:00', '18:00']]. */
export type Shift = [from: string, to: string][] | null
export interface Hr {
  /** Día en que entró cada persona. */
  since: Record<string, Day>
  vacationDays: number
  openings: { id: string; title: string; about: string; since: Day }[]
  candidates: { id: string; openingId: string; name: string; step: 'Recibida' | 'Entrevista' | 'Prueba'; date: Day; note: string }[]
  /** Quien se ha ido en los últimos 12 meses. */
  left: { role: string; date: Day }[]
}

export interface Dataset {
  skin: SkinId
  /** De quién es la Cabina. En Endurance, de los dos socios. El primero es el que sale si nadie elige. */
  directorIds: string[]
  /** Persona que se ve al abrir la demo. */
  defaultPersonId: string
  people: Person[]
  projects: Project[]
  tasks: Task[]
  /** Los 3 de hoy de cada persona: ids de tarea, en orden. */
  focus: Record<string, string[]>
  /** Tareas pospuestas: hasta cuándo y en qué orden. */
  luego?: Record<string, { at: string; seq: number }>
  asks: Ask[]
  calendar: CalendarItem[]
  /** Tareas y acciones en una sola lista, y con qué mensaje de Slack se creó cada una. Lo calcula overlay.ts. */
  items?: Item[]
  links?: Record<string, string>
  decisions: Decision[]
  help: HelpRow[]
  time: TimeEntry[]
  focusSuggestions: FocusSuggestion[]
  activity: ActivityEvent[]
  channels: Channel[]
  messages: Message[]
  orgs: Org[]
  contacts: Contact[]
  deals: Deal[]
  contracts: Contract[]
  touchpoints: TouchPoint[]
  invoices: Invoice[]
  expenses: Expense[]
  /** Modelos de impuestos marcados como presentados en la demo. */
  filed?: string[]
  absences: Absence[]
  /** Horario de cada persona, de lunes a viernes. null = ese día no trabaja. */
  shifts: Record<string, Shift[]>
  hr: Hr
  proposals: Proposal[]
  asistenteJobs: AsistenteJob[]
  asistenteHistory: AsistenteHistoryItem[]
  drafts: Draft[]
}
