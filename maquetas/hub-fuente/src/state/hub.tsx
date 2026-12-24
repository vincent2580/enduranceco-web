/** Estado de la demo: aspecto, persona, módulos y acciones simuladas. Todo vive en memoria: al recargar la página, la demo empieza de cero (la web no guarda nada en el navegador). */
import { IA } from '@/nombre-asistente'
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from '@/components/toast'
import { DATASETS } from '@/data'
import type { ActivityKind, Dataset, Decision, Message, ModuleKey, Person, RecordType, SkinId, StageId, Task, TaskStatus } from '@/data/types'
import { stageLabel, TASK_STATUS } from '@/lib/constants'
import { personOf } from '@/lib/selectors'
import { type Skin, SKIN_ORDER, SKINS } from '@/skins'
import { resetSlack } from './slack'
import { resetTrafico } from './trafico'
import { type Answer, applyOverlay, emptyOverlay, forPerson, newMessage, nextTaskId, type Overlay } from './overlay'

interface Saved {
  skin: SkinId
  modules: Record<ModuleKey, boolean>
  viewAs: Record<SkinId, string>
  overlays: Record<SkinId, Overlay>
  tourSeen: boolean
}
const defaults = (): Saved => ({
  skin: 'endurance',
  modules: { direccion: true, slack: true, clientes: true, leads: true, trafico: true, asistente: true, calendario: true },
  viewAs: { endurance: DATASETS.endurance.defaultPersonId, generico: DATASETS.generico.defaultPersonId },
  overlays: { endurance: emptyOverlay(), generico: emptyOverlay() },
  tourSeen: false,
})
const isPerson = (skin: SkinId, id: string) => DATASETS[skin].people.some((p) => p.id === id && !p.isAgent)

/** Estado de partida. El enlace puede traer ?skin=generico&ver=andres (o ?ver=alejandro). */
function load(): Saved {
  const d = defaults()
  const q = new URLSearchParams(location.search)
  const skin = q.get('skin') as SkinId | null
  if (skin && SKIN_ORDER.includes(skin)) d.skin = skin
  const who = q.get('ver')
  if (who && isPerson(d.skin, who)) d.viewAs[d.skin] = who
  return d
}

type LogInput = { kind: ActivityKind; text: string; projectId?: string; orgId?: string }

export interface HubActions {
  setSkin(skin: SkinId): void
  /** "Ver como". */
  setPerson(personId: string): void
  setModule(key: ModuleKey, on: boolean): void
  /** Borra todas las acciones simuladas y vuelve a los ajustes de partida. */
  reset(): void
  markTourSeen(): void
  /** Envía un mensaje "vía el asistente a nombre de <persona>". Con `threadOf`, responde en el hilo. En un canal público ajeno, además se une. */
  sendMessage(channelId: string, text: string, opts?: { threadOf?: string }): void
  /** Crea una tarea desde un mensaje y los enlaza. Devuelve la tarea. */
  messageToTask(message: Message, opts?: { title?: string; projectId?: string; assigneeId?: string }): Task
  linkMessage(messageId: string, projectId: string): void
  /** Marca un canal como leído para la persona actual. No avisa. */
  markRead(channelId: string): void
  setTaskStatus(taskId: string, status: TaskStatus): void
  toggleCheck(taskId: string, index: number): void
  moveDeal(dealId: string, stage: StageId): void
  /** Cambia campos de un registro. Uso general para edición en ficha. */
  updateRecord(type: RecordType, id: string, patch: Record<string, unknown>, text: string): void
  /** Acepta una propuesta del asistente. `values` sustituye valores si la persona los editó (clave = campo). */
  acceptProposal(id: string, values?: Record<string, string | number>): void
  rejectProposal(id: string): void
  /** Guarda la respuesta y aplica lo que la decisión cambia: proyecto, negocio, tareas y peticiones. */
  answerDecision(id: string, answer: 'go' | 'no'): void
  /** "Yo puedo ayudar": añade o quita a la persona actual. */
  toggleHelp(rowId: string): void
  resolveAsk(id: string): void
  resolveDraft(id: string, result: 'aprobado' | 'descartado'): void
  /** Protege (o libera) un hueco de foco en la agenda de dirección. */
  toggleBlock(id: string): void
  /** Calendario: guarda, mueve o borra. Con `msg`, avisa y deja deshacer. */
  saveCalendar(change: (o: Overlay) => Partial<Overlay>, msg?: { text: string; detail?: string }): void
}

export interface Hub {
  skin: Skin
  skinId: SkinId
  /** Datos con los cambios simulados ya aplicados. Sin los canales privados de los que `me` no es miembro. */
  ds: Dataset
  /** Persona de "Ver como". */
  me: Person
  isDirector: boolean
  modules: Record<ModuleKey, boolean>
  /** Canal → última lectura de la persona actual. Para `unreadCount()`. */
  readAt: Record<string, string>
  /** Decisiones ya contestadas en la demo, la más reciente primero. */
  answered: (Decision & Answer)[]
  /** Bloques de foco protegidos. */
  protectedBlocks: string[]
  /** Acciones simuladas hechas con este aspecto. */
  actionCount: number
  tourSeen: boolean
  actions: HubActions
}

export const HubCtx = createContext<Hub | null>(null)
export const useHub = (): Hub => {
  const h = useContext(HubCtx)
  if (!h) throw new Error('useHub fuera de HubProvider')
  return h
}

let n = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${++n}`

export function HubProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(load)
  // La última versión siempre a mano: dos acciones seguidas no se pisan.
  const ref = useRef(saved)
  const update = useCallback((fn: (s: Saved) => Saved) => {
    ref.current = fn(ref.current)
    setSaved(ref.current)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.skin = saved.skin
    document.title = `${SKINS[saved.skin].company} · Hub (maqueta)`
  }, [saved.skin])

  const actions = useMemo<HubActions>(() => {
    const now = () => {
      const s = ref.current
      const base = DATASETS[s.skin]
      return { skin: s.skin, base, o: s.overlays[s.skin], ds: applyOverlay(base, s.overlays[s.skin]), meId: s.viewAs[s.skin] }
    }
    /** Aplica un cambio, lo apunta en la actividad y avisa con opción de deshacer. */
    const commit = (change: (o: Overlay) => Partial<Overlay>, log: LogInput | null, msg?: { text: string; detail?: string }) => {
      const { skin, o: before, meId } = now()
      const after: Overlay = { ...before, ...change(before) }
      if (log) after.log = [{ id: uid('log'), at: new Date().toISOString(), personId: meId, ...log }, ...after.log]
      const put = (o: Overlay) => update((s) => ({ ...s, overlays: { ...s.overlays, [skin]: o } }))
      put(after)
      if (msg) {
        toast(msg.text, {
          detail: msg.detail,
          undo: () => {
            // Leer canales no cuenta como cambio posterior.
            const cur = ref.current.overlays[skin]
            const changed = (Object.keys(after) as (keyof Overlay)[]).some((k) => k !== 'readAt' && cur[k] !== after[k])
            if (changed) return toast('No se puede deshacer', { detail: 'Ya hay cambios posteriores.' })
            put({ ...before, readAt: cur.readAt })
            toast('Cambio deshecho')
          },
        })
      }
    }
    const patch = (o: Overlay, type: RecordType, id: string, p: Record<string, unknown>) => ({ ...o.patches, [`${type}:${id}`]: { ...o.patches[`${type}:${id}`], ...p } })

    return {
      setSkin: (skin) => update((s) => ({ ...s, skin })),
      setPerson: (id) => update((s) => (isPerson(s.skin, id) ? { ...s, viewAs: { ...s.viewAs, [s.skin]: id } } : s)),
      setModule: (key, on) => update((s) => ({ ...s, modules: { ...s.modules, [key]: on } })),
      reset: () => {
        resetTrafico()
        resetSlack()
        update((s) => ({ ...defaults(), skin: s.skin, tourSeen: true }))
        toast('Demo restablecida', { detail: 'Los datos vuelven a su estado de partida.' })
      },
      markTourSeen: () => update((s) => ({ ...s, tourSeen: true })),

      sendMessage: (channelId, text, opts) => {
        const clean = text.trim()
        if (!clean) return
        const { meId, ds } = now()
        const ch = ds.channels.find((c) => c.id === channelId)!
        const joins = !ch.memberIds.includes(meId)
        commit(
          (o) => ({
            sent: [...o.sent, newMessage(uid('msg'), channelId, meId, clean, opts?.threadOf)],
            joined: joins ? { ...o.joined, [channelId]: [...(o.joined[channelId] ?? []), meId] } : o.joined,
          }),
          null,
          { text: `Mensaje enviado a #${ch.name}`, detail: `Vía ${IA.el}, a nombre de ${personOf(ds, meId)!.name}.${joins ? ' Ya estás en el canal.' : ''}` },
        )
      },
      messageToTask: (message, opts = {}) => {
        const { ds, meId } = now()
        // Un directo o un canal creado en Slack no está en los datos del Hub.
        const ch = ds.channels.find((c) => c.id === message.channelId)
        const projectId = opts.projectId ?? message.linkedProjectId ?? ch?.projectId ?? ds.projects.find((p) => p.orgId === null)!.id
        const plain = message.text.replace(/@\{([\w-]+)\}/g, (_, id: string) => personOf(ds, id)?.name ?? id)
        const task: Task = {
          id: nextTaskId(ds, projectId), title: opts.title?.trim() || (plain.length > 80 ? `${plain.slice(0, 77)}…` : plain), projectId,
          assigneeId: opts.assigneeId ?? meId, status: 'todo', due: null, priority: 'media', estimateMin: 30, checklist: [],
          source: { kind: 'slack', label: ch ? `mensaje en #${ch.name}` : 'mensaje de Slack' },
        }
        commit(
          (o) => ({ extraTasks: [task, ...o.extraTasks], messageLinks: { ...o.messageLinks, [message.id]: { ...o.messageLinks[message.id], linkedTaskId: task.id, linkedProjectId: projectId } } }),
          { kind: 'jira', text: `Creó ${task.id} desde Slack`, projectId },
          { text: `Tarea ${task.id} creada`, detail: task.title },
        )
        return task
      },
      linkMessage: (messageId, projectId) => {
        const p = now().ds.projects.find((x) => x.id === projectId)!
        commit((o) => ({ messageLinks: { ...o.messageLinks, [messageId]: { ...o.messageLinks[messageId], linkedProjectId: projectId } } }), null, { text: 'Mensaje vinculado', detail: p.name })
      },
      markRead: (channelId) => {
        const { meId } = now()
        commit((o) => ({ readAt: { ...o.readAt, [meId]: { ...o.readAt[meId], [channelId]: new Date().toISOString() } } }), null)
      },

      setTaskStatus: (taskId, status) => {
        const t = now().ds.tasks.find((x) => x.id === taskId)
        if (!t || t.status === status) return
        const label = TASK_STATUS[status].label
        commit((o) => ({ patches: patch(o, 'task', taskId, { status }) }), { kind: 'jira', text: `Movió ${taskId} a «${label}»`, projectId: t.projectId }, {
          text: status === 'done' ? 'Tarea hecha' : `Tarea en «${label}»`, detail: `${taskId} · ${t.title}`,
        })
      },
      toggleCheck: (taskId, index) => {
        const t = now().ds.tasks.find((x) => x.id === taskId)!
        commit((o) => ({ checks: { ...o.checks, [taskId]: { ...o.checks[taskId], [index]: !t.checklist[index].done } } }), null)
      },
      moveDeal: (dealId, stage) => {
        const d = now().ds.deals.find((x) => x.id === dealId)
        if (!d || d.stage === stage) return
        commit((o) => ({ patches: patch(o, 'deal', dealId, { stage, updatedAt: new Date().toISOString() }) }), { kind: 'cliente', text: `Pasó «${d.title}» a ${stageLabel(stage)}`, orgId: d.orgId }, {
          text: `Negocio en «${stageLabel(stage)}»`, detail: d.title,
        })
      },
      updateRecord: (type, id, p, text) => commit((o) => ({ patches: patch(o, type, id, p) }), null, { text }),

      acceptProposal: (id, values = {}) => {
        const { ds, meId, base } = now()
        const p = base.proposals.find((x) => x.id === id)!
        const at = new Date().toISOString()
        const orgId = p.target.type === 'org' ? p.target.id : ds.deals.find((d) => p.target.type === 'deal' && d.id === p.target.id)?.orgId
        const projectId = p.createTask?.projectId ?? (p.target.type === 'project' ? p.target.id : p.target.type === 'task' ? ds.tasks.find((t) => t.id === p.target.id)?.projectId : undefined)
        commit(
          (o) => ({
            proposals: { ...o.proposals, [id]: { result: 'aceptada', at, byId: meId } },
            patches: p.changes.length ? patch(o, p.target.type, p.target.id, Object.fromEntries(p.changes.map((c) => [c.field, values[c.field] ?? c.value]))) : o.patches,
            extraTasks: p.createTask ? [{ ...p.createTask, id: nextTaskId(ds, p.createTask.projectId), title: String(values.title ?? p.createTask.title) }, ...o.extraTasks] : o.extraTasks,
            extraContacts: p.createContact ? [...o.extraContacts, { ...p.createContact, id: uid('contacto') }] : o.extraContacts,
          }),
          { kind: 'asistente', text: `Aceptó: ${p.title}`, projectId, orgId },
          { text: 'Propuesta aceptada', detail: p.title },
        )
      },
      rejectProposal: (id) => {
        const { meId } = now()
        commit((o) => ({ proposals: { ...o.proposals, [id]: { result: 'rechazada', at: new Date().toISOString(), byId: meId } } }), null, { text: 'Propuesta rechazada', detail: 'El dato no cambia.' })
      },
      answerDecision: (id, answer) => {
        const { base, meId, ds } = now()
        const d = base.decisions.find((x) => x.id === id)!
        const who = personOf(ds, d.askedById)!.name
        const at = new Date().toISOString()
        const e = d.effects[answer]
        const task = e.task && { ...e.task, id: nextTaskId(ds, e.task.projectId) }
        const result = [e.result, task && `Tarea nueva para ${personOf(ds, task.assigneeId)!.name}: ${task.id}.`].filter(Boolean).join(' ')
        commit(
          (o) => {
            let next = o
            for (const [type, rid, p] of e.set ?? []) next = { ...next, patches: patch(next, type, rid, type === 'deal' ? { ...p, updatedAt: at } : p) }
            for (const t of [d.taskId, ...(e.done ?? [])]) if (t) next = { ...next, patches: patch(next, 'task', t, { status: 'done' }) }
            return {
              patches: next.patches,
              decisions: { ...o.decisions, [id]: { answer, at, byId: meId, result } },
              extraTasks: task ? [task, ...o.extraTasks] : o.extraTasks,
              asks: [...o.asks, ...(e.asks ?? [])],
              helpDone: [...o.helpDone, ...(e.help ?? [])],
              drafts: { ...Object.fromEntries((e.drafts ?? []).map((x) => [x, answer === 'go' ? 'aprobado' as const : 'descartado' as const])), ...o.drafts },
            }
          },
          { kind: 'decision', text: `${answer === 'go' ? 'GO' : 'NO'} a ${d.code}: ${d.question}`, projectId: d.projectId, orgId: d.orgId },
          { text: `${d.code}: ${answer === 'go' ? 'GO' : 'NO'}`, detail: `${result} ${IA.El} avisa a ${who}.` },
        )
      },
      toggleHelp: (rowId) => {
        const { ds, meId } = now()
        const row = ds.help.find((h) => h.id === rowId)!
        const on = !row.helperIds.includes(meId)
        commit((o) => ({ helpers: { ...o.helpers, [rowId]: { ...o.helpers[rowId], [meId]: on } } }), on ? { kind: 'decision', text: `Se ofrece para: ${row.title}`, projectId: row.projectId, orgId: row.orgId } : null, {
          text: on ? 'Te has apuntado' : 'Ya no estás apuntado', detail: row.title,
        })
      },
      resolveAsk: (id) => {
        const a = now().ds.asks.find((x) => x.id === id)!
        const from = personOf(now().ds, a.fromId)!.name
        const verb = a.kind === 'aprobar' ? 'Aprobado' : a.kind === 'revisar' ? 'Revisado' : 'Respondido'
        commit((o) => ({ asks: [...o.asks, id] }), { kind: 'decision', text: `${verb}: ${a.text}`, projectId: a.projectId, orgId: a.orgId }, { text: verb, detail: `${IA.El} avisa a ${from}.` })
      },
      resolveDraft: (id, result) => {
        const d = now().ds.drafts.find((x) => x.id === id)!
        const ok = result === 'aprobado'
        commit((o) => ({ drafts: { ...o.drafts, [id]: result } }), ok ? { kind: 'entrega', text: `Aprobó: ${d.title}`, projectId: d.projectId, orgId: d.orgId } : null, {
          text: ok ? (d.to ? 'Aprobado y enviado (simulado)' : 'Aprobado y guardado') : 'Borrador descartado', detail: d.title,
        })
      },
      toggleBlock: (id) => {
        const on = !now().o.blocks.includes(id)
        commit((o) => ({ blocks: on ? [...o.blocks, id] : o.blocks.filter((b) => b !== id) }), null, {
          text: on ? 'Tiempo protegido' : 'Hueco liberado', detail: on ? 'Está en la agenda. Slack quedará en silencio.' : undefined,
        })
      },
      saveCalendar: (change, msg) => commit(change, null, msg),
    }
  }, [update])

  const value = useMemo<Hub>(() => {
    const { skin } = saved
    const base = DATASETS[skin]
    const o = saved.overlays[skin]
    const ds = forPerson(applyOverlay(base, o), saved.viewAs[skin])
    const me = personOf(ds, saved.viewAs[skin])!
    return {
      skin: SKINS[skin], skinId: skin, ds, me, isDirector: ds.directorIds.includes(me.id), modules: saved.modules, readAt: o.readAt[me.id] ?? {},
      answered: base.decisions.filter((d) => o.decisions[d.id]).map((d) => ({ ...d, ...o.decisions[d.id] })).sort((a, b) => b.at.localeCompare(a.at)),
      protectedBlocks: o.blocks,
      actionCount: o.sent.length + o.log.length,
      tourSeen: saved.tourSeen,
      actions,
    }
  }, [saved, actions])

  return <HubCtx.Provider value={value}>{children}</HubCtx.Provider>
}
