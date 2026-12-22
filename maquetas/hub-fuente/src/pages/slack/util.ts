/** Menciones, textos y avisos de los canales. Sin componentes. */
import { useSyncExternalStore } from 'react'
import type { Dataset, Message, Person } from '@/data/types'
import { capital, daysFromToday, fmtLong } from '@/lib/format'
import { channelMessages, personOf } from '@/lib/selectors'

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Convierte "@Laura Vega" (o solo el nombre de pila, si no hay dos iguales) en la forma guardada @{laura}. */
export function encodeMentions(ds: Dataset, text: string): string {
  const first = (p: Person) => p.name.split(' ')[0]
  const names = ds.people.flatMap((p) => {
    const unique = ds.people.filter((x) => first(x) === first(p)).length === 1
    return unique && first(p) !== p.name ? [[p.name, p.id], [first(p), p.id]] : [[p.name, p.id]]
  })
  return names
    .sort((a, b) => b[0].length - a[0].length)
    .reduce((t, [name, id]) => t.replace(new RegExp(`@${escape(name)}(?![\\p{L}\\d}])`, 'giu'), `@{${id}}`), text)
}
/** Texto sin marcas: "@{laura}" pasa a "Laura Vega". */
export const plainText = (ds: Dataset, text: string): string => text.replace(/@\{([\w-]+)\}/g, (_, id: string) => personOf(ds, id)?.name ?? id)

/** Mismo criterio que unreadCount(): mensajes de hoy, de otra persona, posteriores a la última lectura. */
export const isUnread = (m: Message, personId: string, read?: string): boolean => m.authorId !== personId && daysFromToday(m.at) === 0 && m.at > (read ?? '')
export const unreadMention = (ds: Dataset, channelId: string, personId: string, readAt: Record<string, string>): boolean =>
  channelMessages(ds, channelId).some((m) => m.mentions.includes(personId) && isUnread(m, personId, readAt[channelId]))

/** "Hoy", "Ayer" o "Jueves, 17 de diciembre". */
export const dayTitle = (iso: string): string => {
  const n = daysFromToday(iso)
  return n === 0 ? 'Hoy' : n === -1 ? 'Ayer' : capital(fmtLong(iso))
}

/** Nombre para saludar. */
export const callName = (p?: Person): string => p?.name.split(' ')[0] ?? ''

/** Respuesta que el asistente prepara para un mensaje. La escrita en los datos solo vale si la pregunta era para esta persona. */
export function draftFor(ds: Dataset, m: Message, meId: string): string {
  if (m.suggestedReply && (m.mentions.includes(meId) || m.mentions.length === 0)) return m.suggestedReply
  const author = personOf(ds, m.authorId)
  if (author?.isAgent) return 'Visto. Lo reviso hoy y, si hay que hacer algo, creo la tarea.'
  return `Gracias, ${callName(author)}. Lo miro hoy y te contesto aquí mismo.`
}

const wide = window.matchMedia('(min-width: 1024px)')
const onWide = (cb: () => void) => {
  wide.addEventListener('change', cb)
  return () => wide.removeEventListener('change', cb)
}
/** true en escritorio (mismo corte que la barra lateral). */
export const useWide = (): boolean => useSyncExternalStore(onWide, () => wide.matches)
