/** Personas interesadas en un servicio. Salen de quien descarga el ebook o se añaden a mano. Aquí se les da la forma de la ficha de cliente. TODO es inventado. */
import { day, toDay } from './build'
import type { FichaExtra } from './ficha'
import { flujoDe } from './flujo'
import { SERVICIOS } from './servicios'
import { EBOOK, INTERESTS, type Lead, type LeadStage, NETS } from './trafico'
import type { ActivityEvent, Contact, Dataset, Deal, ISO, Org, Servicio, TouchPoint } from './types'

export interface Product { id: Servicio; name: string }
export const PRODUCTS: Product[] = SERVICIOS.map((s) => ({ id: s.id, name: s.label }))

/** Las etapas de todos los leads, empresas y personas. Al convertirlo sale de Leads y pasa a Proyectos. */
export const LEAD_STAGES: { id: LeadStage; label: string; next: string }[] = [
  { id: 'nuevo', label: 'Nuevo', next: 'Preguntarle qué quiere mejorar' },
  { id: 'cualificado', label: 'Cualificado', next: 'Ver si contesta a los correos' },
  { id: 'propuesta', label: 'Propuesta', next: 'Contarle qué incluye' },
  { id: 'negociacion', label: 'Negociación', next: 'Preguntarle si tiene dudas' },
  { id: 'ganado', label: 'Convertido', next: 'Preguntarle qué tal le va' },
  { id: 'perdido', label: 'Perdido', next: 'No insistir' },
]
export const leadStageLabel = (id: LeadStage) => LEAD_STAGES.find((s) => s.id === id)!.label
const FROM: Record<Lead['status'], LeadStage> = { nuevo: 'nuevo', seguimiento: 'cualificado', hablando: 'propuesta', clientes: 'ganado', perdido: 'perdido' }
/** Etapa y estado son lo mismo visto desde Leads y desde Tráfico. */
export const STATUS_OF: Record<LeadStage, Lead['status']> = { nuevo: 'nuevo', cualificado: 'seguimiento', propuesta: 'hablando', negociacion: 'hablando', ganado: 'clientes', perdido: 'perdido' }
export const stageOf = (l: Lead): LeadStage => l.stage ?? FROM[l.status]
export const originOf = (l: Lead) => (l.manual ? 'Añadido a mano' : NETS.find((n) => n.id === l.net)!.name)

const plus = (at: ISO, days: number) => new Date(new Date(at).getTime() + days * 86_400_000).toISOString()

/** Añade el lead a los datos como si fuera un cliente, para usar la misma ficha. */
export function withLead(ds: Dataset, l: Lead, product: Product, ownerId: string): { ds: Dataset; org: Org } {
  const stage = stageOf(l)
  const saved = (l.ficha ?? {}) as FichaExtra & Partial<Org>
  const owner = saved.ownerId ?? ownerId
  const mail = (id: string, at: ISO, title: string, summary: string): TouchPoint => ({ id: `${l.id}-${id}`, orgId: l.id, at, kind: 'correo', title, summary, personId: owner, source: { kind: 'correo', label: 'correo automático' } })
  const now = new Date().toISOString()
  const suyo = l.form && l.form !== 'ebook' ? flujoDe(l.form, l.interest).find((p) => p.kind === 'correo' && p.when === 'Al momento') : undefined
  const touchpoints = l.manual ? [] : l.form && l.form !== 'ebook' ? (suyo ? [mail('t1', l.at, suyo.title, suyo.text)] : []) : [
    mail('t1', l.at, 'Ebook enviado', EBOOK),
    ...(l.consent && stage !== 'nuevo' ? INTERESTS[l.interest].steps.map((s, i) => mail(`t${i + 2}`, plus(l.at, i ? 7 : 3), s.title, s.text)) : []),
  ].filter((t) => t.at <= now)
  const org = {
    id: l.id, name: l.name, sector: product.name, city: '', kind: 'prospecto', about: '', facts: [],
    // Sin permiso no se le escribe por iniciativa propia: nunca «toca hablar».
    contactEveryDays: l.consent && stage !== 'ganado' && stage !== 'perdido' ? 10 : 9999,
    lastContact: touchpoints.at(-1)?.at ?? l.at, ...saved, ownerId: owner, lead: l,
  } as Org & FichaExtra
  const deal: Deal = {
    id: `d-${l.id}`, title: product.name, service: product.id, orgId: l.id, value: 0, ownerId: owner, nextStep: LEAD_STAGES.find((s) => s.id === stage)!.next, closeDate: day(14),
    updatedAt: stage === 'nuevo' ? l.at : touchpoints.at(-1)?.at ?? l.at, source: { kind: 'manual', label: originOf(l) }, ...l.deal, stage,
  }
  const contact: Contact = { id: `${l.id}-p`, orgId: l.id, name: l.name, role: product.name, email: l.email, source: { kind: 'crm', label: `formulario: ${l.formName ?? 'Ebook'}` } }
  return {
    org,
    ds: { ...ds, orgs: [...ds.orgs, org], contacts: [...ds.contacts, contact], deals: [...ds.deals, deal], touchpoints: [...ds.touchpoints, ...touchpoints], activity: [...(l.log ?? []) as ActivityEvent[], ...ds.activity] },
  }
}
export const leadDay = (l: Lead) => toDay(new Date(l.at))

type Lines = [from: 'c' | 'n', text: string][]
/** Conversación de partida con una persona interesada en un infoproducto. */
export function leadThread(l: Lead, product: string, f: string): { lines: Lines; reply?: string } {
  if (l.manual || !l.consent) return { lines: [] }
  switch (stageOf(l)) {
    case 'cualificado': return { lines: [['c', `Me ha llegado el ebook, gracias. ¿${product} es para quien empieza?`]], reply: `Hola, ${f}. Te lo digo en cuanto sepa un poco más: ¿llevas tiempo vendiendo o empiezas ahora?` }
    case 'propuesta': return { lines: [['n', `Hola, ${f}. ¿Qué te gustaría mejorar primero?`], ['c', 'Cuando me dicen que es caro. Ahí me quedo en blanco.'], ['n', 'Le pasa a casi todo el mundo. ¿Qué sueles contestar?'], ['c', 'Bajo el precio. ¿Me cuentas qué incluye?']], reply: `Claro, ${f}. Te mando el temario y lo vemos juntos. ¿Te va bien mañana a las 10:00?` }
    case 'negociacion': return { lines: [['n', `${f}, te he mandado toda la información de «${product}».`], ['c', 'La tengo. ¿Puedo verlo a mi ritmo?']], reply: `Sí, ${f}, cuando te venga bien. ¿Te queda alguna otra duda?` }
    case 'ganado': return { lines: [['c', 'Ya he entrado. Gracias.'], ['n', `Genial, ${f}. Cualquier duda, me escribes por aquí.`]] }
    case 'perdido': return { lines: [['c', 'Ahora no es buen momento. Quizá más adelante.'], ['n', `Sin problema, ${f}. Gracias por decírmelo.`]] }
    default: return { lines: [] }
  }
}
