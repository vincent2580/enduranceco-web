/** Las ofertas: servicios (ocupan días de la agenda) e infoproductos (sin límite). De aquí salen los leads, los proyectos, los formularios, las páginas y los correos. Demo. */
import type { Tono } from './servicios'
import { EBOOK } from './trafico'
import type { SkinId } from './types'

export interface Oferta {
  id: string
  label: string
  kind: 'servicio' | 'infoproducto'
  tono: Tono
  /** Qué es, en una frase. */
  summary: string
  /** Servicio: cuántos días ocupa, de menos a más. Sin días, depende de cada caso. */
  dias?: [number, number]
  /** Infoproducto: horas de contenido. Cuánto se tarda depende de quien lo hace. */
  horas?: number
  /** Quién lo da: su agenda marca los huecos. */
  who: string[]
  price?: number
  includes: string[]
  /** Página que lo enseña. Varias ofertas pueden compartirla. */
  landing: string
  /** Lo que se pide al final de una pieza de contenido. */
  cta: string
  /** Correo que la presenta. */
  email: { subject: string; text: string; button: string }
  on: boolean
}
export interface Landing { id: string; name: string; title: string; text: string; img: string }

const QUIEN: Record<SkinId, Record<string, string[]>> = {
  endurance: { charla: ['vincent', 'alejandro'], taller: ['vincent', 'marina'], consultoria: ['alejandro', 'ruben'], crm: ['alejandro'], curso: ['vincent'], ebook: ['alejandro'] },
  generico: { charla: ['laura', 'iker'], taller: ['iker', 'carla'], consultoria: ['andres', 'laura'], crm: ['mateo'], curso: ['carla'], ebook: ['iker'] },
}
export const OFERTAS = (skin: SkinId): Oferta[] => {
  const o = (id: string, label: string, kind: Oferta['kind'], tono: Tono, summary: string, rest: Pick<Oferta, 'includes' | 'landing' | 'cta' | 'email'> & Partial<Oferta>): Oferta => ({ id, label, kind, tono, summary, who: QUIEN[skin][id], on: true, ...rest })
  return [
    o('charla', 'Charla', 'servicio', 'cielo', 'Una sesión para todo el equipo, con ejemplos de vuestro sector.', { dias: [1, 2], landing: 'equipos', cta: 'Pide fecha para una charla', includes: ['Una llamada antes para conocer el equipo', 'Ejemplos de vuestro sector', 'Tiempo para preguntas'], email: { subject: 'Una charla para tu equipo', text: 'Reunimos a todo el equipo y trabajamos una idea con ejemplos de vuestro día a día. Se adapta antes a vuestro sector.', button: 'Ver fechas libres' } }),
    o('taller', 'Taller', 'servicio', 'azul', 'Varios días practicando con vuestros casos reales.', { dias: [3, 5], landing: 'equipos', cta: 'Pide fechas para un taller', includes: ['Prácticas con vuestros casos', 'Un guion de venta propio', 'Un resumen con los siguientes pasos'], email: { subject: '¿Lo trabajamos con tu equipo?', text: 'Practicamos con vuestras llamadas y visitas, no con ejemplos de libro. El equipo sale con un guion propio.', button: 'Ver fechas libres' } }),
    o('consultoria', 'Consultoría', 'servicio', 'marino', 'Entramos en la empresa y ordenamos el proceso de venta.', { dias: [5, 5], landing: 'equipos', cta: 'Cuéntanos qué os frena', includes: ['Reunión con dirección', 'Días dentro del equipo', 'Un plan con responsables y fechas'], email: { subject: 'Miramos vuestras ventas por dentro', text: 'Pasamos cinco días con vosotros, vemos dónde se atascan las ventas y os dejamos un plan para arreglarlo.', button: 'Pedir una llamada' } }),
    o('crm', 'CRM', 'servicio', 'morado', 'Un CRM hecho a medida de cómo trabajáis.', { landing: 'crm', cta: 'Reserva una demo del CRM', includes: ['Una demo con un caso parecido', 'Vuestros datos ordenados', 'Formación para usarlo'], email: { subject: 'Quince minutos para ver un CRM a medida', text: 'Te enseño un CRM pensado para un negocio parecido al tuyo. Si te encaja, vemos cómo sería el vuestro.', button: 'Reservar la demo' } }),
    o('curso', 'Curso', 'infoproducto', 'beige', 'Lecciones cortas para practicar por tu cuenta.', { horas: 6, landing: 'curso', cta: 'Mira gratis la primera lección', includes: ['Lecciones de menos de diez minutos', 'Un ejercicio en cada lección', 'Acceso cuando quieras'], email: { subject: 'Si quieres practicarlo en serio', text: 'Lecciones cortas, con un ejercicio en cada una. Empiezas hoy y vas a tu ritmo.', button: 'Ver la primera lección' } }),
    o('ebook', 'Ebook', 'infoproducto', 'arena', 'La primera toma de contacto. Es gratis.', { horas: 1, landing: 'ebook', cta: 'Descarga el ebook gratis', includes: ['Las etapas de una venta', 'Ejemplos de calle', 'Frases para usar mañana'], email: { subject: 'Aquí tienes el ebook', text: 'Se lee en un rato. Si pruebas algo y no te sale, contesta a este correo y lo vemos.', button: 'Abrir el ebook' } }),
  ]
}
export const LANDINGS = (): Landing[] => [
  { id: 'equipos', name: 'Charla, taller y consultoría', title: 'Formación para equipos de venta', text: 'Elige cómo quieres trabajarlo y dinos cuándo os viene bien.', img: 'realista-taller-equipo-640' },
  { id: 'crm', name: 'CRM', title: 'Un CRM hecho a vuestra medida', text: 'Quince minutos para verlo con un caso parecido al vuestro.', img: 'realista-crm-portatil-640' },
  { id: 'curso', name: 'Curso', title: 'La primera lección del curso, gratis', text: 'Pruébala hoy y decide después.', img: 'realista-hoja-de-ruta-mesa-640' },
  { id: 'ebook', name: 'Ebook', title: EBOOK, text: 'Un ebook corto, gratis y con ejemplos de calle. Título provisional.', img: 'realista-ebook-curso-640' },
]
export const duracion = (o: Pick<Oferta, 'kind' | 'dias' | 'horas'>) => o.kind === 'infoproducto' ? (o.horas ? `${o.horas} h, a su ritmo` : 'A su ritmo') : !o.dias ? 'Según cada caso' : o.dias[0] === o.dias[1] ? `${o.dias[0]} ${o.dias[0] === 1 ? 'día' : 'días'}` : `${o.dias[0]} ${o.dias[1] - o.dias[0] === 1 ? 'o' : 'a'} ${o.dias[1]} días`
