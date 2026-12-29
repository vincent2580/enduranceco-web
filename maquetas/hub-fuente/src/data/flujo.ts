/** Qué pasa después de cada formulario. Quien pide un taller no recibe lo mismo que quien descarga el ebook. Las cifras son inventadas. */
import { type Interest, INTERESTS } from './trafico'

export interface Salida { to: string; label: string }
export interface Paso {
  id: string
  kind: 'origen' | 'formulario' | 'correo' | 'persona' | 'fin'
  col: number
  row: 0 | 1
  when: string
  /** Condición para llegar aquí. */
  if?: string
  title: string
  text: string
  subject?: string
  /** Parte de quienes rellenan el formulario que llega aquí. */
  parte: number
  /** Parte de los envíos que se abre, y que contesta. */
  abre?: number
  responde?: number
  exits: Salida[]
}
const a = (to: string, label: string): Salida => ({ to, label })
const origen: Paso = { id: 'origen', kind: 'origen', col: 0, row: 0, when: 'Siempre en marcha', title: 'Redes, web y anuncios', text: 'Cada pieza y cada anuncio llevan a este formulario.', parte: 1, exits: [a('formulario', 'Rellena el formulario')] }
const form = (text: string, exits: Salida[]): Paso => ({ id: 'formulario', kind: 'formulario', col: 1, row: 0, when: 'Al momento', title: 'Rellena el formulario', text, parte: 1, exits })
const correo = (id: string, col: number, row: 0 | 1, when: string, title: string, subject: string, text: string, parte: number, abre: number, responde: number, exits: Salida[], cond?: string): Paso => ({ id, kind: 'correo', col, row, when, title, subject, text, parte, abre, responde, exits, if: cond })
const persona = (id: string, col: number, row: 0 | 1, when: string, title: string, text: string, parte: number, exits: Salida[] = [], cond?: string): Paso => ({ id, kind: 'persona', col, row, when, title, text, parte, exits, if: cond })
const fin = (parte: number, title = 'Se deja en paz', text = 'No hay más correos. Sigue en Leads por si vuelve.', cond = 'Si no contesta'): Paso => ({ id: 'fin', kind: 'fin', col: 5, row: 1, when: 'Aquí termina', if: cond, title, text, parte, exits: [] })

const ASUNTOS: Record<Interest, [string, string, string]> = {
  vender: ['Prueba esto con tu próximo «es caro»', '¿Te llegó el ejercicio?', 'Si quieres practicarlo en serio'],
  tiempo: ['Una tarea que tu equipo puede dejar de hacer', '¿Te llegó la guía?', 'Quince minutos para ver un CRM a medida'],
  equipo: ['Tres dinámicas para la reunión del lunes', '¿Te llegaron las dinámicas?', '¿Lo trabajamos con tu equipo?'],
}
const ebook = (i: Interest): Paso[] => {
  const { offer, steps } = INTERESTS[i], s = ASUNTOS[i]
  return [
    origen,
    { ...form('Recibe el ebook y elige qué quiere mejorar.', [a('correo1', 'Da permiso'), a('solo', 'No da permiso')]), title: 'Pide el ebook' },
    correo('correo1', 2, 0, 'Día 3', steps[0].title, s[0], steps[0].text, 0.66, 0.6, 0.05, [a('oferta', 'Lo abre'), a('reenvio', 'No lo abre')], 'Si da permiso'),
    { id: 'solo', kind: 'fin', col: 2, row: 1, when: 'Aquí termina', if: 'Si no da permiso', title: 'Solo el ebook', text: 'No recibe ningún correo más.', parte: 0.34, exits: [] },
    correo('reenvio', 3, 1, 'Día 5', 'Segundo intento', s[1], 'El mismo correo con otro asunto. Solo una vez.', 0.26, 0.3, 0.02, [a('oferta', 'Seguir')], 'Si no lo abre'),
    correo('oferta', 4, 0, 'Día 7', steps[1].title, s[2], steps[1].text, 0.66, 0.5, 0.15, [a('llamar', 'Contesta'), a('fin', 'No contesta')]),
    persona('llamar', 5, 0, 'El mismo día', 'Le llama una persona', `Se paran los correos y se le ofrece: ${offer}.`, 0.1, [], 'Si contesta'),
    fin(0.56),
  ]
}
const FLUJOS: Record<string, Paso[]> = {
  taller: [
    origen,
    form('Dice cuántas personas venden, qué quieren trabajar y para cuándo.', [a('gracias', 'Enviar')]),
    correo('gracias', 2, 0, 'Al momento', 'Lo tenemos', 'Tu taller: te llamamos mañana', 'Resume lo que ha pedido y dice quién le va a llamar.', 1, 0.82, 0.1, [a('llamada', 'Seguir')]),
    persona('llamada', 3, 0, 'En 24 horas', 'Llamada de 15 minutos', 'Quién la hace: el responsable del lead. Se apunta en su ficha.', 1, [a('propuesta', 'Contesta'), a('hueco', 'No contesta')]),
    correo('hueco', 4, 1, 'Día 3', 'Dos huecos para hablar', '¿Te va mejor el martes o el jueves?', 'Dos horas concretas para elegir una.', 0.35, 0.55, 0.3, [a('propuesta2', 'Elige hora'), a('fin', 'No contesta')], 'Si no contesta'),
    correo('propuesta', 4, 0, 'Día 2', 'Propuesta con fechas', 'Dos fechas para tu taller', 'Qué se trabaja, cuánto dura, el precio y dos fechas.', 0.65, 0.78, 0.4, [a('propuesta2', 'Acepta'), a('fin', 'No acepta')], 'Si contesta'),
    persona('propuesta2', 5, 0, 'El mismo día', 'Se cierra la fecha', 'Pasa a Proyectos como cliente.', 0.24),
    fin(0.76),
  ],
  charla: [
    origen,
    form('Dice el día, la ciudad y cuánta gente va.', [a('agenda', 'Enviar')]),
    persona('agenda', 2, 0, 'El mismo día', 'Mirar la agenda', 'Se comprueba si la fecha está libre y se cuenta el viaje.', 1, [a('libre', 'Está libre'), a('otras', 'Está ocupada')]),
    correo('libre', 3, 0, 'El mismo día', 'La fecha está libre', 'Tenemos libre tu fecha', 'Se guarda la fecha durante siete días.', 0.7, 0.86, 0.35, [a('guion', 'Seguir')], 'Si está libre'),
    correo('otras', 3, 1, 'El mismo día', 'Otras tres fechas', 'Ese día no podemos. ¿Y estos tres?', 'Tres días cercanos, para no perder el evento.', 0.3, 0.7, 0.3, [a('guion', 'Elige otra'), a('fin', 'No puede')], 'Si está ocupada'),
    correo('guion', 4, 0, 'Día 4', 'De qué va la charla', 'Lo que se llevará tu gente', 'El guion, lo que hace falta en la sala y el precio.', 0.85, 0.72, 0.32, [a('reserva', 'La reserva'), a('fin', 'No contesta')]),
    persona('reserva', 5, 0, 'Al aceptar', 'Se reserva el día', 'Pasa a Proyectos como cliente.', 0.28),
    fin(0.72),
  ],
  curso: [
    origen,
    form('Dice cuánto lleva vendiendo.', [a('leccion', 'Enviar')]),
    correo('leccion', 2, 0, 'Al momento', 'Primera lección', 'Tu primera lección, para hoy', 'El enlace a la lección, según lo que lleva vendiendo.', 1, 0.74, 0.04, [a('caso', 'La ve'), a('recuerdo', 'No la ve')]),
    correo('recuerdo', 3, 1, 'Día 2', 'Recordatorio', 'Son nueve minutos', 'El mismo enlace, con lo que va a aprender.', 0.4, 0.42, 0.02, [a('caso', 'La ve'), a('fin', 'No la ve')], 'Si no la ve'),
    correo('caso', 3, 0, 'Día 3', 'Un ejercicio', 'Haz esto en tu próxima llamada', 'Un ejercicio corto para probar lo visto.', 0.72, 0.58, 0.06, [a('matricula', 'Seguir')], 'Si la ve'),
    correo('matricula', 4, 0, 'Día 6', 'Cómo seguir', 'El resto del curso', 'Qué incluye, cuánto dura y cómo apuntarse.', 0.72, 0.52, 0.12, [a('alumno', 'Se apunta'), a('fin', 'No se apunta')]),
    persona('alumno', 5, 0, 'Al pagar', 'Entra en el curso', 'Recibe todas las lecciones y pasa a Proyectos.', 0.1),
    fin(0.9, 'Pasa al ebook', 'Se le ofrece el ebook una sola vez, si dio permiso.', 'Si no se apunta'),
  ],
  crm: [
    origen,
    form('Dice qué tarea repiten y cuántos lo usarían.', [a('hora', 'Enviar')]),
    correo('hora', 2, 0, 'Al momento', 'Elegir hora', 'Elige hora para la demo', 'Un enlace con las horas libres de la semana.', 1, 0.8, 0.1, [a('demo', 'Elige hora'), a('ejemplo', 'No elige')]),
    persona('demo', 3, 0, 'El día elegido', 'Demo de 15 minutos', 'Se enseña con la tarea que ha contado, no con una genérica.', 0.55, [a('resumen', 'Seguir')], 'Si elige hora'),
    correo('ejemplo', 3, 1, 'Día 3', 'Un caso parecido', 'Así quitamos una tarea como la tuya', 'Un ejemplo de su tamaño y otra vez el enlace.', 0.45, 0.48, 0.1, [a('resumen', 'Pide la demo'), a('fin', 'No contesta')], 'Si no elige'),
    correo('resumen', 4, 0, 'Al día siguiente', 'Resumen y precio', 'Lo que vimos ayer, en una página', 'Qué se haría primero, en cuánto tiempo y a qué precio.', 0.62, 0.76, 0.28, [a('cierre', 'Acepta'), a('fin', 'No acepta')]),
    persona('cierre', 5, 0, 'Al aceptar', 'Empieza el proyecto', 'Pasa a Proyectos como cliente.', 0.17),
    fin(0.83),
  ],
  consultoria: [
    origen,
    form('Dice qué les frena y cuántas personas venden.', [a('llamada', 'Enviar')]),
    persona('llamada', 2, 0, 'En 24 horas', 'Llama un socio', 'Quien lleva la consultoría. Veinte minutos para entender el problema.', 1, [a('reunion', 'Contesta'), a('hueco', 'No contesta')]),
    correo('hueco', 3, 1, 'Día 2', 'Te hemos llamado', 'Te he llamado, ¿cuándo te viene bien?', 'Firmado por quien ha llamado, con dos horas.', 0.4, 0.6, 0.35, [a('plan', 'Elige hora'), a('fin', 'No contesta')], 'Si no contesta'),
    persona('reunion', 3, 0, 'Semana 1', 'Reunión con el equipo', 'Se escuchan llamadas reales y se ve dónde se atascan.', 0.6, [a('plan', 'Seguir')], 'Si contesta'),
    correo('plan', 4, 0, 'Semana 2', 'Plan en una página', 'Por dónde empezaríamos', 'Tres pasos, quién hace qué y el precio.', 0.74, 0.84, 0.4, [a('cierre', 'Acepta'), a('fin', 'No acepta')]),
    persona('cierre', 5, 0, 'Al aceptar', 'Empieza la consultoría', 'Pasa a Proyectos como cliente.', 0.27),
    fin(0.73),
  ],
}
export const flujoDe = (flow: string, interest: Interest): Paso[] => FLUJOS[flow] ?? ebook(interest)
/** Un correo en pausa no sale: el contacto sigue por el primer camino, o acaba si ese camino pedía una respuesta. */
export const salidasDe = (p: Paso, off: boolean): Salida[] => (p.kind === 'correo' && off && p.exits.length > 1 ? [{ ...p.exits[p.col === 4 ? p.exits.length - 1 : 0], label: 'Seguir' }] : p.exits)
/** Clave con la que se guardan la pausa y los textos de un correo. */
export const claveCorreo = (formId: string, flow: string, interest: Interest, paso: string) => `${formId}${flow === 'ebook' ? `-${interest}` : ''}:${paso}`

const PARTE_EBOOK: Record<Interest, number> = { vender: 0.45, tiempo: 0.3, equipo: 0.25 }
export interface CifrasCorreo { sent: number; opened: number; clicks: number; answered: number }
export const respuestasDe = (flow: string, interest: Interest, total: number) => (flow === 'ebook' ? Math.round(total * PARTE_EBOOK[interest]) : total)
/** `ritmo` baja un poco lo de antes: las aperturas han ido a mejor. */
export function cifras(p: Paso, total: number, ritmo = 1): CifrasCorreo {
  const sent = Math.round(total * p.parte), opened = Math.round(sent * (p.abre ?? 0) * ritmo)
  return { sent, opened, clicks: Math.round(opened * 0.38 * ritmo), answered: Math.round(sent * (p.responde ?? 0) * ritmo) }
}
/** Todos los correos de un formulario. Los del ebook, sumando lo que quiere mejorar cada uno. */
export function correosDe(flow: string, total: number, ritmo = 1): { interest: Interest; paso: Paso; c: CifrasCorreo }[] {
  const ints: Interest[] = FLUJOS[flow] ? ['vender'] : ['vender', 'tiempo', 'equipo']
  return ints.flatMap((i) => flujoDe(flow, i).filter((p) => p.kind === 'correo').map((paso) => ({ interest: i, paso, c: cifras(paso, respuestasDe(FLUJOS[flow] ? flow : 'ebook', i, total), ritmo) })))
}
