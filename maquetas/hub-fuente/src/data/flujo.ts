/** El recorrido de un contacto: del contenido a la llamada. Las cifras son inventadas. */
import { type Interest, INTERESTS } from './trafico'

export type NodeId = 'contenido' | 'ebook' | 'solo' | 'correo1' | 'reenvio' | 'oferta' | 'llamar' | 'fin'
export type MailId = 'correo1' | 'reenvio' | 'oferta'
export interface FlowNode { id: NodeId; col: number; row: 0 | 1; when: string; /** Condición para llegar aquí. */ if?: string; mail?: true; end?: true }
export const NODES: FlowNode[] = [
  { id: 'contenido', col: 0, row: 0, when: 'Siempre en marcha' },
  { id: 'ebook', col: 1, row: 0, when: 'Al momento' },
  { id: 'correo1', col: 2, row: 0, when: 'Día 3', if: 'Si da permiso', mail: true },
  { id: 'solo', col: 2, row: 1, when: 'Aquí termina', if: 'Si no da permiso', end: true },
  { id: 'reenvio', col: 3, row: 1, when: 'Día 5', if: 'Si no lo abre', mail: true },
  { id: 'oferta', col: 4, row: 0, when: 'Día 7', mail: true },
  { id: 'llamar', col: 5, row: 0, when: 'El mismo día', if: 'Si contesta', end: true },
  { id: 'fin', col: 5, row: 1, when: 'Aquí termina', if: 'Si no contesta', end: true },
]
export const nodeOf = (id: NodeId) => NODES.find((n) => n.id === id)!
export interface Exit { to: NodeId; label: string }
export const EXITS: Record<NodeId, Exit[]> = {
  contenido: [{ to: 'ebook', label: 'Descarga el ebook' }],
  ebook: [{ to: 'correo1', label: 'Da permiso' }, { to: 'solo', label: 'No da permiso' }],
  correo1: [{ to: 'oferta', label: 'Lo abre' }, { to: 'reenvio', label: 'No lo abre' }],
  reenvio: [{ to: 'oferta', label: 'Seguir' }],
  oferta: [{ to: 'llamar', label: 'Contesta' }, { to: 'fin', label: 'No contesta' }],
  solo: [], llamar: [], fin: [],
}
/** Un correo en pausa no sale: el contacto sigue hacia el siguiente paso. */
export const exitsOf = (id: NodeId, off: (id: NodeId) => boolean): Exit[] =>
  nodeOf(id).mail && off(id) ? [{ to: id === 'oferta' ? 'fin' : 'oferta', label: 'Seguir' }] : EXITS[id]

export const SUBJECTS: Record<Interest, Record<MailId, string>> = {
  vender: { correo1: 'Prueba esto con tu próximo «es caro»', reenvio: '¿Te llegó el ejercicio?', oferta: 'Si quieres practicarlo en serio' },
  tiempo: { correo1: 'Una tarea que tu equipo puede dejar de hacer', reenvio: '¿Te llegó la guía?', oferta: 'Quince minutos para ver un CRM a medida' },
  equipo: { correo1: 'Tres dinámicas para la reunión del lunes', reenvio: '¿Te llegaron las dinámicas?', oferta: '¿Lo trabajamos con tu equipo?' },
}
export function nodeText(id: NodeId, interest: Interest): { title: string; text: string } {
  const { offer, steps } = INTERESTS[interest]
  switch (id) {
    case 'contenido': return { title: 'Contenido en redes', text: 'Cada pieza termina en el enlace del ebook.' }
    case 'ebook': return { title: 'Ebook y formulario', text: 'Deja nombre, correo y teléfono, y elige qué quiere mejorar.' }
    case 'correo1': return { title: steps[0].title, text: steps[0].text }
    case 'reenvio': return { title: 'Segundo intento', text: 'El mismo correo con otro asunto. Solo una vez.' }
    case 'oferta': return { title: steps[1].title, text: steps[1].text }
    case 'llamar': return { title: 'Le llama una persona', text: `Se paran los correos y se le ofrece: ${offer}.` }
    case 'solo': return { title: 'Solo el ebook', text: 'No recibe ningún correo más.' }
    case 'fin': return { title: 'Se deja en paz', text: 'No hay más correos. Sigue en Contactos por si vuelve.' }
  }
}
