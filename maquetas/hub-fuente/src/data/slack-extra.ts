/** Lo que Slack añade a los canales de los datos: mensajes directos, reacciones, estados y automatizaciones. TODO es inventado. */
import { chat } from './build'
import type { Channel, Dataset, ISO, Message } from './types'

export type Conv = Channel & { dm?: true; local?: true }
export interface SlackFile { id: string; name: string; kind: 'imagen' | 'audio' | 'archivo'; note: string; url?: string }
export type Msg = Message & { files?: SlackFile[]; edited?: true }
export interface Flow { id: string; name: string; convId: string; trigger: 'hora' | 'entrada' | 'reaccion'; time?: string; emoji?: string; text: string; on: boolean; lastDay?: string }
export interface Scheduled { id: string; convId: string; text: string; at: ISO; threadOf?: string }
export interface Reminder { id: string; text: string; at: ISO; convId?: string; msgId?: string; fired?: true }
export interface Status { emoji: string; text: string; until: ISO | null }

export const QUICK = ['✅', '👀', '🙌']
export const EMOJIS: [name: string, list: string[]][] = [
  ['Reacciones', ['👍', '👎', '✅', '👀', '🙌', '👏', '🙏', '💪', '🔥', '🎉', '❤️', '💯', '🤝', '👌', '✋', '🫡']],
  ['Caras', ['😀', '😄', '😂', '🙂', '😉', '😊', '😍', '😎', '🤔', '😅', '😬', '😮', '😴', '😢', '😤', '🥳']],
  ['Trabajo', ['📌', '📎', '📅', '⏰', '📞', '💬', '📈', '📉', '💡', '📝', '🚀', '🎯', '⚠️', '❓', '❗', '🔒']],
  ['Otros', ['☕', '🍕', '🌴', '🏠', '🚗', '✈️', '🎧', '🎁', '⭐', '☀️', '🌧️', '🌱', '🐢', '🏆', '⚽', '🎂']],
]
export const STATUSES: [emoji: string, text: string, minutes: number | null][] = [
  ['📅', 'En una reunión', 60], ['📞', 'En una llamada', 30], ['☕', 'Descanso', 30], ['🏠', 'Desde casa', 480], ['🎧', 'Concentración', 120], ['🌴', 'De vacaciones', null],
]
/** Las reacciones de los datos vienen con nombre. */
export const emojiOf = (label: string) => (label === 'Bien' ? '👍' : label)

const pair = (a: string, b: string) => `dm-${[a, b].sort().join('--')}`
export const dmId = pair
const SCRIPTS = (id: string, a: string, b: string): Message[][] => [
  chat(id, [[-1, '12:10', a, '¿Tienes diez minutos mañana?'], [-1, '12:14', b, 'Sí, a las 11:30 me va bien.'], [0, '09:20', a, 'Perfecto, te llamo a esa hora.']]),
  chat(id, [[-2, '16:30', b, 'Te he dejado las notas en el proyecto.'], [-2, '16:41', a, 'Gracias, las leo hoy.'], [0, '10:12', b, '¿Las has podido ver?']]),
  chat(id, [[-3, '09:05', a, '¿Quién lleva la sala esta semana?'], [-3, '09:12', b, 'Yo me encargo.'], [-1, '17:20', a, 'Genial, gracias.']]),
]
/** Un directo entre cada dos personas. Entre las cuatro primeras ya hay conversación. */
export function directs(ds: Dataset): { convs: Conv[]; msgs: Message[] } {
  const convs: Conv[] = [], msgs: Message[] = []
  let k = 0
  ds.people.forEach((p, i) => ds.people.slice(i + 1).forEach((q, j) => {
    const id = pair(p.id, q.id)
    convs.push({ id, name: '', topic: '', memberIds: [p.id, q.id], private: true, dm: true })
    if (i + 1 + j < 4 && !q.isAgent && !p.isAgent) msgs.push(...SCRIPTS(id, p.id, q.id)[k++ % 3])
    if (q.isAgent) msgs.push(...chat(id, [[-1, '08:00', q.id, 'Escríbeme aquí y te digo qué tienes pendiente hoy.']]))
  }))
  return { convs, msgs }
}
export const flowsOf = (ds: Dataset): Flow[] => [
  { id: 'fl-1', name: 'Resumen de la mañana', convId: ds.channels[0].id, trigger: 'hora', time: '09:00', text: 'Buenos días. ¿Qué es lo primero de hoy?', on: false },
  { id: 'fl-2', name: 'Bienvenida', convId: ds.channels[0].id, trigger: 'entrada', text: 'Te damos la bienvenida al canal. Lo importante está en los mensajes fijados.', on: true },
]

/** «recordatorio en 20 minutos», «mañana a las 9:00», «a las 17:30». Devuelve el texto sin la parte de la hora. */
export function parseWhen(input: string): { text: string; at: ISO } {
  let text = input
  const at = new Date()
  const take = (rx: RegExp) => { const m = text.match(rx); if (m) text = text.replace(m[0], ' '); return m }
  const inn = take(/\ben (\d+) ?(min(?:utos?)?|h(?:oras?)?)(?!\p{L})/iu)
  if (inn) at.setMinutes(at.getMinutes() + Number(inn[1]) * (inn[2].toLowerCase().startsWith('h') ? 60 : 1))
  else {
    const tomorrow = take(/(?<!\p{L})mañana(?!\p{L})/iu)
    const time = take(/\ba las? (\d{1,2})(?:[:.](\d{2}))?/i)
    if (tomorrow) at.setDate(at.getDate() + 1)
    if (time) at.setHours(Number(time[1]), Number(time[2] ?? 0), 0, 0)
    else if (tomorrow) at.setHours(9, 0, 0, 0)
    else at.setHours(at.getHours() + 1)
    if (time && at.getTime() <= Date.now()) at.setDate(at.getDate() + 1)
  }
  return { text: text.replace(/\s+/g, ' ').trim().replace(/^(que|de)\s+/i, ''), at: at.toISOString() }
}
