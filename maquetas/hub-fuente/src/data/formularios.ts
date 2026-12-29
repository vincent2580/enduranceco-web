/** Preguntas de tipo «agenda» enseñan las fechas libres de quien da el servicio.
 *  Los formularios de la web. Cada uno pregunta lo suyo y abre su propio flujo de correos. TODO es inventado. */
import { EBOOK } from './trafico'
import type { Servicio } from './types'

export interface Pregunta { id: string; label: string; type: 'texto' | 'opciones' | 'fecha' | 'agenda'; options?: string[]; on: boolean }
export interface Formulario {
  id: string
  name: string
  /** Lo que se pide. El ebook no es un servicio: depende de lo que quiera mejorar. */
  service: Servicio | null
  title: string
  text: string
  button: string
  img: string
  on: boolean
  questions: Pregunta[]
  /** Flujo de correos que abre (ver flujo.ts). */
  flow: string
}
const p = (id: string, label: string, options?: string[], type: Pregunta['type'] = options ? 'opciones' : 'texto'): Pregunta => ({ id, label, type, options, on: true })
const f = (id: string, name: string, service: Servicio | null, title: string, text: string, button: string, img: string, questions: Pregunta[]): Formulario => ({ id, name, service, title, text, button, img, on: true, questions, flow: id })
export const FORMULARIOS = (): Formulario[] => [
  f('ebook', 'Ebook', null, EBOOK, 'Un ebook corto, gratis y con ejemplos de calle. Título provisional.', 'Enviadme el ebook', 'realista-ebook-curso-640', [p('interes', '¿Qué te gustaría mejorar?', ['Vender mejor', 'Quitarme tareas repetidas', 'Formar a mi equipo'])]),
  f('taller', 'Taller', 'taller', 'Un taller para tu equipo de ventas', 'Cuéntanos cómo es tu equipo y te proponemos fechas.', 'Pedir fechas', 'realista-taller-equipo-640', [p('equipo', '¿Cuántas personas venden?', ['1 a 5', '6 a 15', 'Más de 15']), p('tema', '¿Qué queréis trabajar?', ['Cerrar ventas', 'Objeciones', 'Llamadas']), p('cuando', '¿Qué fechas os vienen bien?', undefined, 'agenda')]),
  f('charla', 'Charla', 'charla', 'Una charla para tu evento', 'Dinos el día y el lugar. Miramos la agenda y te contestamos.', 'Preguntar por la fecha', 'realista-charla-escenario-640', [p('fecha', 'Fecha del evento', undefined, 'fecha'), p('asistentes', '¿Cuánta gente va?', ['Hasta 50', '50 a 200', 'Más de 200']), p('ciudad', 'Ciudad')]),
  f('curso', 'Curso', 'curso', 'La primera lección del curso, gratis', 'Pruébala hoy y decide después.', 'Ver la primera lección', 'realista-hoja-de-ruta-mesa-640', [p('nivel', '¿Cuánto llevas vendiendo?', ['Empiezo ahora', '1 a 3 años', 'Más de 3 años'])]),
  f('crm', 'CRM', 'crm', 'Un CRM hecho a vuestra medida', 'Quince minutos para verlo con un caso parecido al vuestro.', 'Reservar la demo', 'realista-crm-portatil-640', [p('tarea', '¿Qué tarea repetís cada día?'), p('usuarios', '¿Cuántos lo usaríais?', ['1 a 5', '6 a 20', 'Más de 20'])]),
  f('consultoria', 'Consultoría', 'consultoria', 'Miramos vuestras ventas por dentro', 'Una conversación para saber dónde se atascan.', 'Pedir una llamada', 'realista-apreton-de-manos-640', [p('freno', '¿Qué os frena más?', ['Pocos contactos', 'Se enfrían', 'Cuesta cerrar']), p('equipo', '¿Cuántas personas venden?', ['1 a 5', '6 a 15', 'Más de 15']), p('cuando', '¿Qué semana os viene bien?', undefined, 'agenda')]),
]
