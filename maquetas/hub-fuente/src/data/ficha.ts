/** Lo que la ficha de cliente añade a cada organización: CIF, más personas, chats, notas, llamadas y documentos. TODO es inventado y sale de los datos que ya hay (negocio, contratos, historia). */
import { projectOf } from '@/lib/selectors'
import { leadThread, stageOf } from './leads'
import { EBOOK, type Lead } from './trafico'
import type { Contact, Dataset, Deal, ISO, Org } from './types'

export const firstName = (name: string) => name.split(' ')[0]

export interface ChatMsg {
  id: string
  at: ISO
  /** Id de alguien del equipo, o null si escribe el cliente. */
  byId: string | null
  text: string
  file?: string
}
export interface Note { id: string; at: ISO; byId: string; text: string; pinned?: boolean; /** Al editar: la nota que cambia y lo que decía. */ de?: string; antes?: string }
/** Las notas como están ahora, sin las que ya se han cambiado. */
export const vivas = (all: Note[]) => { const viejas = new Set(all.map((n) => n.de)); return all.filter((n) => !viejas.has(n.id)) }
/** Una por persona: la que tiene fijada o, si no, la última. Las fijadas, primero. */
export function arribaDe(all: Note[]): Note[] {
  const list = [...vivas(all)].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at))
  return list.filter((n, i) => list.findIndex((x) => x.byId === n.byId) === i)
}
export interface Call { id: string; at: ISO; byId: string; title: string; text: string }
export interface OrgDoc { id: string; at: ISO; byId: string | null; title: string; kind: string; /** Subido en la demo: se ve el archivo de verdad. */ url?: string; mime?: string }
/** Lo que se cambia en la demo se guarda dentro de la organización, con updateRecord(). */
export interface FichaExtra {
  fichaPeople?: Contact[]
  fichaChats?: Record<string, ChatMsg[]>
  fichaNotes?: Note[]
  fichaCalls?: Call[]
  fichaDocs?: OrgDoc[]
  /** Oportunidades añadidas en la ficha: cada una con sus propias fases. */
  fichaDeals?: Deal[]
  /** La ficha es de un lead de infoproductos, no de una empresa. */
  lead?: Lead
}
export const extra = (o: Org): FichaExtra => o as Org & FichaExtra

const COMPRAS = ['Teresa Cobo', 'Gabriel Ríos', 'Lucía Herrero', 'Samuel Prieto', 'Noelia Rey', 'Víctor Salgado', 'Olga Barrios', 'Jaime Tapia', 'Celia Montes', 'Adrián Luque', 'Rebeca Soto', 'Ismael Parra', 'Alicia Fuentes']
const DIRECCION = ['Fernando Arias', 'Beatriz Lara', 'Joaquín Peña', 'Silvia Robles', 'Ramón Cuesta', 'Elena Paredes', 'Gonzalo Mena', 'Patricia Vera', 'Emilio Carrión', 'Nieves Aguado', 'Tomás Riera', 'Cristina Pardo', 'Álvaro Nieto']

const indexOf = (ds: Dataset, org: Org) => ds.orgs.findIndex((o) => o.id === org.id)
const before = (at: ISO, hours: number) => new Date(new Date(at).getTime() - hours * 3_600_000).toISOString()
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const cifOf = (ds: Dataset, org: Org) => `B0000${String(1070 + indexOf(ds, org) * 13)}`
export const phoneOf = (ds: Dataset, org: Org, i: number) => extra(org).lead ? extra(org).lead!.phone || 'sin teléfono' : `600 000 ${String(100 + indexOf(ds, org) * 5 + i)}`

/** Personas de la organización: las de los datos, quien decide y quien compra si faltan, y las añadidas en la demo. */
export function peopleOf(ds: Dataset, org: Org): Contact[] {
  const rows = ds.contacts.filter((c) => c.orgId === org.id)
  if (extra(org).lead) return rows
  const i = indexOf(ds, org)
  const domain = rows[0]?.email.split('@')[1] ?? `${org.id}.example`
  const make = (id: string, name: string, role: string): Contact => ({ id: `${org.id}-${id}`, orgId: org.id, name, role, email: `${plain(name).replace(/\s+/g, '.')}@${domain}`, source: { kind: 'crm', label: 'ficha del cliente' } })
  const more: Contact[] = []
  if (!rows.some((c) => /direc|gerente|dueñ|socio|propiet/i.test(c.role))) more.push(make('direccion', DIRECCION[i % DIRECCION.length], 'Dirección general'))
  if (!rows.some((c) => /compras/i.test(c.role))) more.push(make('compras', COMPRAS[i % COMPRAS.length], 'Compras'))
  return [...rows.filter((c) => c.main), ...rows.filter((c) => !c.main), ...more, ...(extra(org).fichaPeople ?? [])]
}

/** Negocio que manda en la ficha: el abierto o, si no hay, el último. */
const leadDeal = (ds: Dataset, org: Org): Deal | undefined => {
  const rows = ds.deals.filter((d) => d.orgId === org.id)
  return rows.find((d) => d.stage !== 'ganado' && d.stage !== 'perdido') ?? [...rows].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
}

interface Thread { lines: [from: 'c' | 'n', text: string][]; reply?: string }
/** Casos en los que la historia cuenta otra cosa y el texto general no valdría. */
const OWN: Record<string, (f: string) => Thread> = {
  calanueva: (f) => ({ lines: [['n', `${f}, ¿confirmamos la sesión del jueves?`], ['c', 'Tenemos que cancelarla otra vez. Las tardes no nos van bien.'], ['n', 'Gracias por avisar. Busco otra manera y te digo.'], ['c', 'Vale. ¿Cuándo hablamos?']], reply: `${f}, ¿te va bien mañana a las 10:00? Te llamo yo.` }),
  letras: (f) => ({ lines: [['n', `${f}, gracias por el día de hoy. ¿Qué te ha parecido?`], ['c', 'Muy bien. El equipo ha salido con ganas.'], ['n', 'Me alegro. Os escribo más adelante para un repaso.'], ['c', 'Perfecto, aquí estamos.']], reply: `Hola, ${f}. ¿Cómo os ha ido desde el taller? Me gustaría proponerte un repaso.` }),
}
function mainThread(ds: Dataset, org: Org, f: string): Thread {
  const lead = extra(org).lead
  if (lead) return leadThread(lead, org.sector, f)
  if (ds.skin === 'endurance' && OWN[org.id]) return OWN[org.id](f)
  const d = leadDeal(ds, org)
  const t = d ? `«${d.title}»` : 'lo que hablamos'
  switch (d?.stage) {
    case 'nuevo': return { lines: [['c', `Hola. Nos interesa ${t}. ¿Cómo trabajáis?`], ['n', `Hola, ${f}. Primero vemos cómo lo hacéis hoy y después te digo por dónde empezaría.`], ['c', 'Me parece bien. Te lo cuento mejor por teléfono.']], reply: `Perfecto, ${f}. ¿Te va bien mañana a las 10:00? Te llamo yo.` }
    case 'cualificado': return { lines: [['n', `${f}, gracias por el rato de hoy. ¿Qué es lo primero que te gustaría cambiar?`], ['c', 'Que todos trabajen igual. Ahora cada uno lo hace a su manera.'], ['n', 'Apuntado. Lo tengo en cuenta para la propuesta.'], ['c', '¿Cuándo podríamos empezar?']], reply: 'Antes me gustaría ver al equipo trabajando un día. ¿Cuál os va mejor la semana que viene?' }
    case 'propuesta': return { lines: [['c', `Hola. ¿Cómo va la propuesta de ${t}?`], ['n', `La estoy terminando, ${f}. Quiero que se entienda bien qué incluye.`], ['c', 'Genial. ¿Lleva alguna sesión de repaso?']], reply: `Buena pregunta, ${f}. Lo reviso y lo vemos juntos. ¿Te va bien mañana a las 10:00?` }
    case 'negociacion': return { lines: [['n', `${f}, ¿has podido leer la propuesta de ${t}?`], ['c', 'Sí. Me encaja, pero el precio lo tengo que hablar.'], ['n', '¿Qué te preocupa más, el total o el plazo de pago?'], ['c', 'El plazo. ¿Se puede pagar en dos veces?']], reply: `Lo miro hoy y te contesto, ${f}. ¿Hablamos mañana a las 10:00 y lo cerramos?` }
    case 'perdido': return { lines: [['c', 'Por ahora lo dejamos. Gracias por todo.'], ['n', `Gracias por decírmelo, ${f}. ¿Te escribo en primavera?`], ['c', 'Sí, mejor.']] }
    default: return { lines: [['n', `${f}, ¿cómo va el equipo con los cambios?`], ['c', 'Bien. Aún cuesta, pero ya se nota.'], ['n', 'Eso es lo normal al principio. Seguimos.'], ['c', '¿Me pasas el resumen de la última reunión?']], reply: `Claro, ${f}. Te lo mando ahora.` }
  }
}
function otherThread(ds: Dataset, org: Org, c: Contact, main: string, owner: string): Thread {
  const f = firstName(c.name)
  const stage = leadDeal(ds, org)?.stage
  const client = ds.contracts.some((k) => k.orgId === org.id)
  if (c.role === 'Compras')
    return client || stage === 'negociacion'
      ? { lines: [['c', `Hola, soy ${f}, de compras. ¿Me pasas vuestros datos para el alta de proveedor?`], ['n', `Hola, ${f}. Te los mando hoy por correo.`], ['c', 'Gracias. ¿A cuántos días se paga la factura?']], reply: 'Lo confirmo y te contesto hoy.' }
      : { lines: [] }
  if (c.role === 'Dirección general') return stage === 'nuevo' ? { lines: [] } : { lines: [['n', `Hola, ${f}. Soy ${owner}. ¿Qué tendría que pasar para que esto merezca la pena?`], ['c', `Que se note en tres meses. El día a día lo lleva ${main}.`], ['n', 'Entendido. Te iré contando.']] }
  if (extra(org).fichaPeople?.some((p) => p.id === c.id)) return { lines: [] }
  return client
    ? { lines: [['c', '¿A qué hora empezamos el próximo día?'], ['n', 'A las 10:00, como siempre.'], ['c', 'Perfecto, aviso al equipo.']] }
    : { lines: [['n', `Gracias por explicármelo tan bien, ${f}.`], ['c', 'A ti. Cualquier cosa, me dices.']] }
}
/** Chat con una persona y la respuesta que propondría el asistente al último mensaje. */
export function chatOf(ds: Dataset, org: Org, people: Contact[], c: Contact): { msgs: ChatMsg[]; reply?: string } {
  const owner = ds.people.find((p) => p.id === org.ownerId)!
  const i = people.indexOf(c)
  const t = i === 0 ? mainThread(ds, org, firstName(c.name)) : otherThread(ds, org, c, firstName(people[0].name), firstName(owner.name))
  // Termina en el último contacto de la historia; los demás chats, unos días antes.
  const end = before(baseContact(ds, org), i * 47)
  const gap = [0, 0.4, 1.5, 26, 27]
  const seed = t.lines.map(([from, text], k): ChatMsg => ({ id: `${c.id}-m${k}`, at: before(end, gap[t.lines.length - 1 - k]), byId: from === 'c' ? null : owner.id, text }))
  return { msgs: [...seed, ...(extra(org).fichaChats?.[c.id] ?? [])], reply: t.reply }
}
/** Último contacto según la historia, sin contar lo hecho en la demo. */
const baseContact = (ds: Dataset, org: Org): ISO => ds.touchpoints.filter((t) => t.orgId === org.id).map((t) => t.at).sort().at(-1) ?? org.lastContact

export function notesOf(ds: Dataset, org: Org, people: Contact[]): Note[] {
  const saved = extra(org).fichaNotes
  if (saved) return saved
  const lead = extra(org).lead
  if (lead) return ['propuesta', 'negociacion'].includes(stageOf(lead)) ? [{ id: `${org.id}-n1`, at: before(baseContact(ds, org), 2), byId: org.ownerId, text: 'Se atasca con «es caro». Empezar por ahí cuando hablemos.' }] : []
  const main = people[0] ? firstName(people[0].name) : org.name
  const at = baseContact(ds, org)
  // En unas fichas las dos notas son de la misma persona y en otras de dos.
  const otra = ds.people.filter((p) => !p.isAgent && p.id !== org.ownerId)[indexOf(ds, org) % 4]?.id ?? org.ownerId
  const second = ds.skin === 'endurance' && org.id === 'calanueva' ? 'Han cancelado más de una vez. Escuchar antes de proponer otra fecha.' : {
    nuevo: 'Prefiere hablar por teléfono antes de recibir nada por escrito.',
    cualificado: 'Le importa que el equipo lo use de verdad, más que el precio.',
    propuesta: 'Va a comparar. Explicar bien qué incluye y qué no.',
    negociacion: `Quien decide es ${main}. Compras mira el plazo de pago.`,
    ganado: 'Pedirle una referencia cuando acabe el proyecto.',
    perdido: 'No insistir ahora. Volver a hablar en primavera.',
  }[leadDeal(ds, org)?.stage ?? 'nuevo']
  return [
    { id: `${org.id}-n1`, at: before(at, 191), byId: indexOf(ds, org) % 3 === 1 ? org.ownerId : otra, text: `Mejor por la mañana. Por la tarde cuesta localizar a ${main}.` },
    { id: `${org.id}-n2`, at: before(at, 23), byId: org.ownerId, text: second },
  ]
}
export function callsOf(ds: Dataset, org: Org, people: Contact[]): Call[] {
  const seed: Call[] = people[0] && leadDeal(ds, org)?.stage !== 'nuevo' && !extra(org).lead ? [{ id: `${org.id}-c1`, at: before(baseContact(ds, org), 25), byId: org.ownerId, title: `Llamada con ${people[0].name}`, text: 'Repaso de los próximos pasos. 12 minutos.' }] : []
  return [...seed, ...(extra(org).fichaCalls ?? [])]
}
export function docsOf(ds: Dataset, org: Org): OrgDoc[] {
  const lead = extra(org).lead
  if (lead) return [...(lead.manual ? [] : [{ id: `${org.id}-ebook`, at: lead.at, byId: null, title: lead.form && lead.form !== 'ebook' ? `Formulario: ${lead.formName}` : `Ebook: ${EBOOK}`, kind: lead.form && lead.form !== 'ebook' ? (lead.answers ?? []).join(', ') || 'Sin respuestas' : 'PDF que se descargó' }]), ...(extra(org).fichaDocs ?? [])].sort((a, b) => b.at.localeCompare(a.at))
  return [
    ...ds.projects.filter((p) => p.orgId === org.id).flatMap((p) => p.startHere.documents.map((d, i) => ({ id: `${p.id}-doc${i}`, at: `${d.updated}T09:00:00`, byId: d.byId, title: d.title, kind: `${d.kind}, ${projectOf(ds, p.id)!.name}` }))),
    ...ds.contracts.filter((k) => k.orgId === org.id).map((k) => ({ id: `${k.id}-doc`, at: `${k.start}T10:00:00`, byId: org.ownerId, title: `Contrato: ${k.title}`, kind: 'PDF' })),
    ...ds.deals.filter((d) => d.orgId === org.id && d.stage === 'negociacion').map((d) => ({ id: `${d.id}-doc`, at: d.updatedAt, byId: d.ownerId, title: `Propuesta: ${d.title}`, kind: 'PDF' })),
    ...(extra(org).fichaDocs ?? []),
  ].sort((a, b) => b.at.localeCompare(a.at))
}
