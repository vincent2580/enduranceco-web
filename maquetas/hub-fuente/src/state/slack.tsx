/** Lo que se hace en Slack dentro de la demo. En memoria y uno por marca. Los mensajes de canal van por el Hub; aquí vive el resto. */
import { type ReactNode, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { toast } from '@/components/toast'
import { mentionsIn } from '@/data/build'
import { type Conv, directs, dmId, type Flow, flowsOf, type Msg, type Reminder, type Scheduled, type SlackFile, type Status } from '@/data/slack-extra'
import type { Dataset, Message, SkinId } from '@/data/types'
import { channelMessages, focusTasks, personOf, unreadCount } from '@/lib/selectors'
import { type Hub, HubCtx, useHub } from './hub'

interface Mine {
  starred: string[]; muted: string[]; saved: { id: string; done?: true }[]; drafts: Record<string, string>
  scheduled: Scheduled[]; reminders: Reminder[]; status: Status | null; pause: string | null; unreadFrom: Record<string, string>
}
const EMPTY: Mine = { starred: [], muted: [], saved: [], drafts: {}, scheduled: [], reminders: [], status: null, pause: null, unreadFrom: {} }
export interface Huddle { convId: string; byId: string; since: string; mic: boolean; cam: boolean; screen: boolean }
interface SlackState {
  convs: Conv[]; msgs: Msg[]; edits: Record<string, string>; gone: Record<string, true>
  /** Mensaje → emoji → quién. Se suma a las reacciones de los datos. */
  rx: Record<string, Record<string, string[]>>
  pins: Record<string, string[]>; links: Record<string, { linkedTaskId?: string; linkedProjectId?: string }>
  joined: Record<string, string[]>; left: Record<string, string[]>; topics: Record<string, string>; canvas: Record<string, string>
  mine: Record<string, Mine>; flows: Flow[] | null; huddle: Huddle | null
}
const start = (): SlackState => ({ convs: [], msgs: [], edits: {}, gone: {}, rx: {}, pins: {}, links: {}, joined: {}, left: {}, topics: {}, canvas: {}, mine: {}, flows: null, huddle: null })
let all: Record<SkinId, SlackState> = { endurance: start(), generico: start() }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const put = (skin: SkinId, s: SlackState) => { all = { ...all, [skin]: s }; emit() }
const subscribe = (l: () => void) => (listeners.add(l), () => { listeners.delete(l) })
export function resetSlack() { all = { endurance: start(), generico: start() }; emit() }

let n = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${++n}`
const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])
export const isAll = (text: string) => /@(canal|aquí)(?!\p{L})/u.test(text)

const cache = new Map<string, ReturnType<typeof directs>>()
const directsOf = (ds: Dataset) => { if (!cache.has(ds.skin)) cache.set(ds.skin, directs(ds)); return cache.get(ds.skin)! }

/** Los datos del Hub más directos, canales nuevos, ediciones y archivos. */
function withSlack(ds: Dataset, s: SlackState, meId: string): Dataset {
  const d = directsOf(ds)
  const convs = [...ds.channels, ...d.convs, ...s.convs].map((c): Conv => {
    const ids = [...new Set([...c.memberIds, ...(s.joined[c.id] ?? [])])].filter((id) => !s.left[c.id]?.includes(id))
    const name = (c as Conv).dm ? c.memberIds.filter((id) => id !== meId).map((id) => personOf(ds, id)?.name).join(', ') : c.name
    return { ...c, name, memberIds: ids, topic: s.topics[c.id] ?? c.topic }
  }).filter((c) => !c.private || c.memberIds.includes(meId))
  const seen = new Set(convs.map((c) => c.id))
  const fix = (m: Msg): Msg => ({ ...m, ...s.links[m.id], ...(s.edits[m.id] ? { text: s.edits[m.id], edited: true as const } : {}) })
  const messages = [...ds.messages, ...d.msgs, ...s.msgs.filter((m) => !m.threadOf)].filter((m) => seen.has(m.channelId) && !s.gone[m.id]).map((m) => ({
    ...fix(m), replies: [...m.replies, ...s.msgs.filter((r) => r.threadOf === m.id)].filter((r) => !s.gone[r.id]).map(fix).sort((a, b) => a.at.localeCompare(b.at)),
  }))
  return { ...ds, channels: convs, messages }
}

export function useSlack() {
  const hub = useHub()
  const { skinId, me } = hub
  const s = useSyncExternalStore(subscribe, () => all[skinId])
  const cur = () => all[skinId]
  const set = (patch: Partial<SlackState>, msg?: string, detail?: string) => {
    const before = cur(), after = { ...before, ...patch }
    put(skinId, after)
    if (msg) toast(msg, { detail, undo: () => (cur() === after ? put(skinId, before) : toast('No se puede deshacer', { detail: 'Ya hay cambios posteriores.' })) })
  }
  const mineNow = () => cur().mine[me.id] ?? EMPTY
  const setMine = (patch: Partial<Mine>, msg?: string, detail?: string) => set({ mine: { ...cur().mine, [me.id]: { ...mineNow(), ...patch } } }, msg, detail)
  const add = (m: Pick<Msg, 'channelId' | 'authorId' | 'text'> & Partial<Msg>) => {
    const conv = [...hub.ds.channels, ...cur().convs].find((c) => c.id === m.channelId)
    const row: Msg = { id: uid('sm'), at: new Date().toISOString(), replies: [], ...m, mentions: [...new Set([...mentionsIn(m.text), ...(isAll(m.text) ? conv?.memberIds ?? [] : [])])].filter((x) => x !== m.authorId) }
    set({ msgs: [...cur().msgs, row] })
    return row
  }
  const agent = hub.ds.people.find((p) => p.isAgent)!
  const flows = s.flows ?? flowsOf(hub.ds)
  const run = (when: (f: Flow) => boolean) => flows.filter((f) => f.on && when(f)).forEach((f) => add({ channelId: f.convId, authorId: agent.id, text: f.text }))
  return {
    ...s, flows, my: s.mine[me.id] ?? EMPTY, setMine,
    add,
    /** Mensaje mío en directos, canales nuevos o con archivos. */
    post(convId: string, text: string, x: { threadOf?: string; files?: SlackFile[] } = {}) {
      add({ channelId: convId, authorId: me.id, text: text.trim(), ...x })
      const c = cur()
      if (c.left[convId]?.includes(me.id)) set({ left: { ...c.left, [convId]: c.left[convId].filter((i) => i !== me.id) } })
      if (convId === dmId(me.id, agent.id) && !x.threadOf) {
        const tasks = focusTasks(hub.ds, me.id).filter((t) => t.status !== 'done')
        setTimeout(() => add({ channelId: convId, authorId: agent.id, text: tasks.length ? `Hoy te quedan ${tasks.length}:\n${tasks.map((t) => `- ${t.title}`).join('\n')}` : 'Hoy no te queda ninguna tarea.' }), 900)
      }
    },
    react(m: Msg, emoji: string) {
      const of = cur().rx[m.id] ?? {}
      const on = !of[emoji]?.includes(me.id)
      set({ rx: { ...cur().rx, [m.id]: { ...of, [emoji]: flip(of[emoji] ?? [], me.id) } } })
      if (on) run((f) => f.trigger === 'reaccion' && f.convId === m.channelId && f.emoji === emoji)
    },
    edit: (id: string, text: string) => set({ edits: { ...cur().edits, [id]: text } }, 'Mensaje editado'),
    remove: (id: string) => set({ gone: { ...cur().gone, [id]: true } }, 'Mensaje eliminado'),
    pin: (m: Msg) => { const list = cur().pins[m.channelId] ?? []; set({ pins: { ...cur().pins, [m.channelId]: flip(list, m.id) } }, list.includes(m.id) ? 'Ya no está fijado' : 'Mensaje fijado') },
    link: (id: string, l: SlackState['links'][string]) => set({ links: { ...cur().links, [id]: { ...cur().links[id], ...l } } }),
    save: (id: string) => { const list = mineNow().saved, on = list.some((x) => x.id === id); setMine({ saved: on ? list.filter((x) => x.id !== id) : [{ id }, ...list] }, on ? 'Quitado de «Más tarde»' : 'Guardado en «Más tarde»') },
    savedDone: (id: string) => setMine({ saved: mineNow().saved.map((x) => (x.id !== id ? x : x.done ? { id } : { id, done: true })) }),
    star: (id: string) => setMine({ starred: flip(mineNow().starred, id) }),
    mute: (id: string) => setMine({ muted: flip(mineNow().muted, id) }, mineNow().muted.includes(id) ? 'Avisos activados' : 'Canal silenciado'),
    draft: (key: string, text: string) => { const { [key]: _, ...rest } = mineNow().drafts; if ((mineNow().drafts[key] ?? '') !== text) setMine({ drafts: text.trim() ? { ...rest, [key]: text } : rest }) },
    markUnread: (m: Msg) => setMine({ unreadFrom: { ...mineNow().unreadFrom, [m.channelId]: new Date(new Date(m.at).getTime() - 1).toISOString() } }, 'Marcado como no leído'),
    opened: (id: string) => { const { [id]: x, ...rest } = mineNow().unreadFrom; if (x) setMine({ unreadFrom: rest }) },
    schedule: (convId: string, text: string, at: string, threadOf?: string) => setMine({ scheduled: [...mineNow().scheduled, { id: uid('pr'), convId, text, at, threadOf }] }, 'Mensaje programado'),
    unschedule: (id: string) => setMine({ scheduled: mineNow().scheduled.filter((x) => x.id !== id) }),
    remind: (text: string, at: string, m?: Msg) => setMine({ reminders: [...mineNow().reminders, { id: uid('rec'), text, at, convId: m?.channelId, msgId: m && (m.threadOf ?? m.id) }] }, 'Recordatorio guardado', text),
    unremind: (id: string) => setMine({ reminders: mineNow().reminders.filter((x) => x.id !== id) }),
    fire: (id: string) => setMine({ reminders: mineNow().reminders.map((x) => (x.id === id ? { ...x, fired: true } : x)) }),
    status: (x: Status | null) => setMine({ status: x }, x ? 'Estado guardado' : 'Estado borrado'),
    pause: (until: string | null) => setMine({ pause: until }, until ? 'Notificaciones en pausa' : 'Notificaciones activadas'),
    create(c: { name: string; topic: string; memberIds: string[]; private?: boolean; dm?: true }): string {
      const id = uid('canal')
      set({ convs: [...cur().convs, { id, local: true, ...c, ...(c.dm ? { private: true } : {}) }] }, c.dm ? undefined : 'Canal creado', c.dm ? undefined : `#${c.name}`)
      return id
    },
    join(id: string, who: string[]) {
      const c = cur()
      set({ joined: { ...c.joined, [id]: [...new Set([...(c.joined[id] ?? []), ...who])] }, left: { ...c.left, [id]: (c.left[id] ?? []).filter((x) => !who.includes(x)) } }, who.length === 1 && who[0] === me.id ? 'Ya estás en el canal' : 'Personas añadidas')
      run((f) => f.trigger === 'entrada' && f.convId === id)
    },
    leave: (id: string, who: string) => set({ left: { ...cur().left, [id]: [...(cur().left[id] ?? []), who] } }, who === me.id ? 'Has salido del canal' : 'Persona quitada del canal'),
    topic: (id: string, text: string) => set({ topics: { ...cur().topics, [id]: text } }, 'Tema cambiado'),
    writeCanvas: (id: string, text: string) => set({ canvas: { ...cur().canvas, [id]: text } }),
    saveFlow: (f: Omit<Flow, 'id' | 'on'>) => set({ flows: [...flows, { ...f, id: uid('fl'), on: true }] }, 'Automatización creada', f.name),
    toggleFlow: (id: string) => set({ flows: flows.map((f) => (f.id === id ? { ...f, on: !f.on } : f)) }),
    dropFlow: (id: string) => set({ flows: flows.filter((f) => f.id !== id) }, 'Automatización eliminada'),
    runDaily(day: string, time: string) {
      const due = flows.filter((f) => f.on && f.trigger === 'hora' && f.time === time && f.lastDay !== day)
      if (!due.length) return
      set({ flows: flows.map((f) => (due.includes(f) ? { ...f, lastDay: day } : f)) })
      due.forEach((f) => add({ channelId: f.convId, authorId: agent.id, text: f.text }))
    },
    huddleStart: (convId: string) => set({ huddle: { convId, byId: me.id, since: new Date().toISOString(), mic: true, cam: false, screen: false } }),
    huddleSet: (p: Partial<Huddle>) => { const h = cur().huddle; if (h) set({ huddle: { ...h, ...p } }) },
    huddleEnd() {
      const h = cur().huddle
      if (!h) return
      set({ huddle: null })
      add({ channelId: h.convId, authorId: h.byId, text: `🎧 Reunión rápida terminada. Ha durado ${Math.max(1, Math.round((Date.now() - new Date(h.since).getTime()) / 60_000))} min.` })
    },
  }
}
export type SlackApi = ReturnType<typeof useSlack>

/** Da a las pantallas de Slack los datos completos y manda cada acción a su sitio. */
export function SlackScope({ children }: { children: ReactNode }) {
  const hub = useHub()
  const sl = useSlack()
  const { convs, msgs, edits, gone, links, joined, left, topics } = sl
  const ds = useMemo(() => withSlack(hub.ds, sl, hub.me.id), [hub.ds, hub.me.id, convs, msgs, edits, gone, links, joined, left, topics])
  const inHub = (id: string) => hub.ds.channels.some((c) => c.id === id)
  const own = (id: string) => !hub.ds.messages.some((m) => m.id === id || m.replies.some((r) => r.id === id))
  const value: Hub = {
    ...hub, ds, readAt: { ...hub.readAt, ...sl.my.unreadFrom },
    actions: {
      ...hub.actions,
      sendMessage: (id, text, o) => { if (!text.trim()) return; if (!inHub(id) || isAll(text) || sl.left[id]?.includes(hub.me.id) || (o?.threadOf && own(o.threadOf))) sl.post(id, text, o); else hub.actions.sendMessage(id, text, o) },
      messageToTask: (m: Message, o) => { const t = hub.actions.messageToTask(m, o); if (own(m.id)) sl.link(m.id, { linkedTaskId: t.id, linkedProjectId: t.projectId }); return t },
      linkMessage: (id, projectId) => { hub.actions.linkMessage(id, projectId); if (own(id)) sl.link(id, { linkedProjectId: projectId }) },
      markRead: (id) => { hub.actions.markRead(id); sl.opened(id) },
    },
  }
  return <HubCtx.Provider value={value}>{children}</HubCtx.Provider>
}

/** Mensajes sin leer de una conversación. «Marcar como no leído» cuenta aunque el mensaje sea de otro día. */
export function unreadOf(hub: Hub, sl: SlackApi, id: string): number {
  const from = sl.my.unreadFrom[id]
  return from ? channelMessages(hub.ds, id).filter((m) => m.at > from).length : unreadCount(hub.ds, id, hub.me.id, hub.readAt)
}
/** Para el número del menú: todo lo mío menos lo silenciado. */
export function useSlackUnread(): number {
  const hub = useHub()
  const sl = useSlack()
  const ds = withSlack(hub.ds, sl, hub.me.id)
  return ds.channels.filter((c) => c.memberIds.includes(hub.me.id) && !sl.my.muted.includes(c.id)).reduce((k, c) => k + unreadOf({ ...hub, ds }, sl, c.id), 0)
}

/** Envía lo programado y lanza recordatorios y automatizaciones, desde cualquier pantalla. */
export function RelojSlack() {
  const hub = useHub()
  const sl = useSlack()
  const last = useRef({ hub, sl })
  last.current = { hub, sl }
  useEffect(() => {
    const tick = () => {
      const { hub: h, sl: x } = last.current
      const now = new Date().toISOString()
      for (const p of x.my.scheduled.filter((q) => q.at <= now)) { x.unschedule(p.id); x.post(p.convId, p.text, { threadOf: p.threadOf }); toast('Mensaje programado enviado') }
      for (const r of x.my.reminders.filter((q) => !q.fired && q.at <= now)) { x.fire(r.id); if (!x.my.pause || x.my.pause <= now) toast('Recordatorio', { detail: r.text }) }
      if (x.my.status?.until && x.my.status.until <= now) x.setMine({ status: null })
      if (x.my.pause && x.my.pause <= now) x.setMine({ pause: null })
      const d = new Date()
      if (h.modules.slack) x.runDaily(d.toDateString(), `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)
    }
    const t = setInterval(tick, 3000)
    return () => clearInterval(t)
  }, [])
  return null
}
