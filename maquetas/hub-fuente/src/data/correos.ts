/** Los correos de cada cliente, en conversaciones. Los de partida cuentan lo mismo que su historia; TODO es inventado. */
import { type FichaExtra, firstName, peopleOf } from './ficha'
import type { Dataset, ISO, Org } from './types'

/** Correo escrito en la demo. */
export interface SentMail {
  id: string
  at: ISO
  byId: string
  to: string
  body: string
  cc?: string
  subject?: string
  /** Conversación a la que contesta. Si falta, empieza una. */
  thread?: string
  files?: string[]
}
export const mailsOf = (o: Org): SentMail[] => (o as Org & { sentMails?: SentMail[] }).sentMails ?? []

export interface Correo { id: string; at: ISO; /** Del equipo; si falta, es del cliente. */ byId?: string; from: string; to: string[]; cc: string[]; body: string; files: string[] }
export interface Hilo { id: string; subject: string; at: ISO; msgs: Correo[] }

/** Lo que dice cada correo de la historia: [quién, cuántas horas antes del último, texto]. «c» es el cliente y «n» el equipo. */
type Guion = ['c' | 'n', number, string][]
const GUION: Record<string, Guion> = {
  'Una visita por trimestre': [['n', 27, 'Te paso el resumen de este mes. La oficina del centro ya sigue los cinco pasos en casi todas las visitas.\n\n¿Cómo quieres que sigamos el año que viene?'], ['c', 0, 'Nos está yendo bien y no quiero que se pierda. ¿Podríais venir una vez por trimestre el año que viene?\n\nDesde enero lo llevará Rosa, así que ponla en copia a partir de ahora.']],
  'Fechas para la visita': [['n', 20, 'Nos gustaría ver una venta en la oficina antes de cerrar el mes. ¿Qué día os viene bien?'], ['c', 0, 'Esta semana puede ser. Dime día y aviso a la oficina del centro para que os esperen.']],
  'Seguimiento de los lunes': [['n', 5, 'Os propongo quince minutos cada lunes para repasar cómo va cada oficina. Sin informes, solo hablarlo.'], ['c', 0, 'De acuerdo. Quince minutos los lunes a primera hora.']],
  'Cancelan otra vez': [['n', 22, '¿Confirmamos la sesión del jueves por la tarde? Llevo preparados los ejemplos que me pedisteis.'], ['c', 0, 'Tenemos que cancelarla otra vez. Las tardes no nos van bien: es cuando más visitas hay.\n\n¿Podemos hablar y buscar otra forma?']],
  'Taller de seguimiento': [['c', 0, 'El equipo ha terminado contento y ya hacen menos descuentos. Nos gustaría hacer dos sesiones más después de fiestas.\n\n¿Nos pasas precio?']],
  'Cambio de director': [['n', 48, 'Os dejo el plan del curso para los 11 gimnasios. ¿Lo vemos esta semana?'], ['c', 0, 'Hemos cambiado de director y hasta primavera no vamos a empezar nada nuevo. Prefiero esperar y que lo decida él.\n\nGracias por todo.']],
  'Quieren empezar pronto': [['n', 26, 'Gracias por la reunión. Preparo la propuesta con lo que nos contasteis de las llamadas.'], ['c', 0, 'Nos gustaría empezar pronto. ¿Podría estar la propuesta esta semana?\n\nEn copia va Irene, que es quien lo llevará.']],
  'Piden precio': [['c', 0, 'Queremos hacerlo con los 12 comerciales a la vez. ¿Cuánto costaría y cuántos días serían?']],
  'Nos escriben desde la web': [['c', 0, 'Vendemos a unos 300 restaurantes con cuatro comerciales. He visto vuestra web y me interesa una charla para el equipo.\n\n¿Cómo funciona?']],
  'Compra el curso': [['c', 3, 'Acabo de comprar el curso. ¿Por dónde me recomiendas empezar?'], ['n', 0, 'Empieza por la primera lección, la de «es caro». Son nueve minutos. Pruébala en tu próxima llamada y me cuentas.']],
  'Faltan 22 camiones': [['n', 19, 'En el panel solo vemos una parte de la flota. ¿Puedes mirar si los aparatos están encendidos?'], ['c', 0, 'Faltan 22 camiones. El aparato no envía datos desde el lunes. Lo estamos revisando con el proveedor.']],
  'Datos que faltan': [['n', 30, 'Para la previsión nos haría falta el histórico de compras de los dos últimos años.'], ['c', 0, 'Lo estoy buscando. Una parte está en el programa antiguo. Te lo mando en cuanto lo tenga.']],
  'Quieren renovar': [['c', 0, 'La encuesta nos está sirviendo mucho. Nos gustaría seguir un año más.\n\n¿Cómo lo hacemos?']],
  'Paran hasta elegir proveedor': [['c', 0, 'Estamos comparando dos opciones para la tienda. Hasta que elijamos, prefiero parar el proyecto.']],
  'Deciden en dos semanas': [['c', 0, 'Lo decidimos en dos semanas. ¿Puedes mandarnos la oferta cuanto antes? Así la vemos con calma.']],
  'Quieren vender en línea': [['c', 0, 'Queremos vender nuestros libros desde la web y no sabemos por dónde empezar. ¿Nos vemos y te lo cuento?']],
}
/** Los correos automáticos de los formularios (flujo.ts), tal como los lee quien los recibe. */
const AUTOMATICOS: Record<string, string> = {
  'Ebook enviado': 'Aquí tienes el ebook. Se lee en un rato y lleva ejemplos de calle.\n\nSi pruebas algo y no te sale, contesta a este correo y lo vemos.',
  'Un ejercicio del ebook': 'La próxima vez que te digan «es caro», no bajes el precio. Pregunta: «¿Comparado con qué?». Y escucha.\n\nCuéntame qué te contestan.',
  'El curso': 'Si te ha servido el ejercicio, en el curso hay más como ese, con llamadas y visitas a dos voces.\n\n¿Quieres que te cuente qué incluye?',
  'Guía para automatizar una tarea': 'Elige una sola tarea: la que haces igual todos los días. En la guía te decimos cómo quitártela, paso a paso.',
  'El CRM a medida': '¿Tienes quince minutos? Te enseño un CRM hecho para un negocio parecido al tuyo.',
  'Tres dinámicas para el equipo': 'Te paso tres dinámicas cortas para la próxima reunión. Solo hacen falta dos sillas y un reloj.',
  'El taller': '¿Lo trabajamos con tu equipo? En una llamada de quince minutos vemos si encaja.',
  'Lo tenemos': 'Hemos recibido lo que nos cuentas de tu equipo. Mañana te llamo para entenderlo bien y proponerte fechas.',
  'Primera lección': 'Aquí tienes la primera lección. Son nueve minutos. Mírala hoy y úsala en tu próxima llamada.',
  'Elegir hora': 'Gracias por contarnos qué tarea os quita más tiempo. Elige la hora que te venga bien y te enseño cómo quedaría.',
}
/** Con quién más se habla: sin esto no se notaría la diferencia entre responder y responder a todos. */
const CON_COPIA = new Set(['Una visita por trimestre', 'Quieren empezar pronto', 'Cancelan otra vez', 'Faltan 22 camiones', 'Taller de seguimiento', 'Piden precio', 'Deciden en dos semanas'])
/** Horas antes; si cae en fin de semana, el viernes. */
function antes(at: ISO, h: number): ISO {
  const d = new Date(new Date(at).getTime() - h * 3_600_000)
  while (h && d.getDay() % 6 === 0) d.setDate(d.getDate() - 1)
  return d.toISOString()
}
const lista = (s?: string) => (s ? s.split(', ').filter(Boolean) : [])

export function hilosDe(ds: Dataset, org: Org): Hilo[] {
  const people = peopleOf(ds, org), equipo = (id: string) => ds.people.find((p) => p.id === id)?.name ?? ''
  const lead = (org as Org & FichaExtra).lead
  const hilos: Hilo[] = ds.touchpoints.filter((t) => t.orgId === org.id && t.kind === 'correo').map((t) => {
    // Escribe quien se nombra en la historia.
    const autor = people.find((p) => t.summary.includes(p.name)) ?? people[0], otro = people.find((p) => p.id !== autor?.id), cc = CON_COPIA.has(t.title) && otro ? [otro.name] : []
    const nuestro = equipo(t.personId), auto = lead && AUTOMATICOS[t.title], guion: Guion = auto ? [['n', 0, auto]] : GUION[t.title] ?? [[lead ? 'n' : 'c', 0, t.summary]]
    return {
      id: t.id, subject: t.title, at: t.at,
      msgs: guion.map(([q, h, texto], i): Correo => ({
        id: `${t.id}-${i}`, at: antes(t.at, h), byId: q === 'n' ? t.personId : undefined, from: q === 'n' ? nuestro : autor?.name ?? org.name, to: [q === 'n' ? autor?.name ?? org.name : nuestro], cc, files: [],
        body: q === 'n' ? `Hola, ${firstName(autor?.name ?? org.name)}:\n\n${texto}\n\nUn saludo,\n${nuestro}` : `Hola, ${firstName(nuestro)}:\n\n${texto}\n\nUn saludo,\n${firstName(autor?.name ?? org.name)}`,
      })),
    }
  })
  for (const m of [...mailsOf(org)].sort((a, b) => a.at.localeCompare(b.at))) {
    const msg: Correo = { id: m.id, at: m.at, byId: m.byId, from: equipo(m.byId), to: lista(m.to), cc: lista(m.cc), body: m.body, files: m.files ?? [] }
    const h = hilos.find((x) => x.id === m.thread)
    if (h) { h.msgs.push(msg); h.at = m.at } else hilos.push({ id: m.id, subject: m.subject ?? `Correo a ${m.to}`, at: m.at, msgs: [msg] })
  }
  return hilos.sort((a, b) => b.at.localeCompare(a.at))
}
