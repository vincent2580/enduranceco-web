/** Estado de «Tráfico», uno por marca. En memoria, como el resto de la demo: al recargar empieza de cero. */
import { useSyncExternalStore } from 'react'
import { toast } from '@/components/toast'
import { captionsFor, type Idea, IDEAS, type Lead, LEADS, type LeadStage, type Media, MEDIA, type Piece, PIECES, script, SERVICIO_DE } from '@/data/trafico'
import { leadStageLabel, type Product, PRODUCTS, STATUS_OF } from '@/data/leads'
import { type Campana, CAMPANAS } from '@/data/captacion'
import { type Formulario, FORMULARIOS } from '@/data/formularios'
import type { Deal, Servicio, SkinId } from '@/data/types'
import { useHub } from './hub'

export type AutoKey = 'temas' | 'guiones' | 'montaje' | 'correos'
export interface TraficoState {
  pieces: Piece[]
  ideas: Idea[]
  leads: Lead[]
  /** Contactos añadidos en la demo: se suman a las cifras. */
  added: Lead[]
  media: Media[]
  auto: Record<AutoKey, boolean>
  campaigns: Campana[]
  forms: Formulario[]
  /** Correos en pausa, y textos cambiados. La clave la da claveCorreo(); la del cuerpo acaba en «:texto». */
  paused: string[]
  subjects: Record<string, string>
  products: Product[]
}
const start = (): TraficoState => ({ pieces: PIECES(), ideas: IDEAS(), leads: LEADS(), added: [], media: MEDIA, campaigns: CAMPANAS(), forms: FORMULARIOS(), auto: { temas: true, guiones: true, montaje: false, correos: true }, paused: [], subjects: {}, products: PRODUCTS })
let all: Record<SkinId, TraficoState> = { endurance: start(), generico: start() }
const listeners = new Set<() => void>()
const put = (skin: SkinId, s: TraficoState) => {
  all = { ...all, [skin]: s }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => (listeners.add(l), () => { listeners.delete(l) })
/** «Restablecer» en Ajustes. */
export function resetTrafico() {
  all = { endurance: start(), generico: start() }
  listeners.forEach((l) => l())
}

let n = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${++n}`
/** Cambiar esto en una pieza ya aprobada obliga a revisarla otra vez. */
const CONTENT: (keyof Piece)[] = ['scenes', 'captions', 'nets', 'format']

export function useTrafico() {
  const { skinId, ds } = useHub()
  const state = useSyncExternalStore(subscribe, () => all[skinId])
  const set = (patch: Partial<TraficoState>, msg?: { text: string; detail?: string }) => {
    const before = all[skinId]
    const after = { ...before, ...patch }
    put(skinId, after)
    if (msg) toast(msg.text, { detail: msg.detail, undo: () => (all[skinId] === after ? put(skinId, before) : toast('No se puede deshacer', { detail: 'Ya hay cambios posteriores.' })) })
  }
  const cur = () => all[skinId]
  // Quien ya es cliente no vuelve a «Leads», aunque el cambio se haya hecho desde otra pantalla.
  const convertidos = new Set(ds.orgs.map((o) => o.leadId).filter(Boolean))
  return {
    ...state,
    leads: convertidos.size ? state.leads.map((l) => (convertidos.has(l.id) ? { ...l, status: 'clientes' as const, stage: 'ganado' as const } : l)) : state.leads,
    /** Cambia una pieza. Si ya estaba programada y cambia el contenido, vuelve a revisión. */
    updatePiece(id: string, patch: Partial<Piece>, msg?: { text: string; detail?: string }) {
      const p = cur().pieces.find((x) => x.id === id)!
      const back = p.status === 'programada' && !patch.status && CONTENT.some((k) => k in patch)
      set({ pieces: cur().pieces.map((x) => (x.id === id ? { ...x, ...patch, ...(back ? { status: 'revision' as const } : {}) } : x)) }, msg)
      if (back) toast('Vuelve a revisión', { detail: 'Has cambiado una pieza aprobada. Hay que aprobarla otra vez.' })
    },
    /** Convierte una idea en pieza con guion. Devuelve su id. */
    ideaToPiece(idea: Idea, owner: 0 | 1): string {
      const id = uid('pieza')
      const p: Piece = { id, title: idea.title, format: idea.format, nets: idea.nets, status: 'guion', owner, scenes: script(idea.lines), captions: captionsFor(idea.nets, idea.hook, idea.lines[2][0]), date: null, time: '09:00' }
      set({ pieces: [p, ...cur().pieces], ideas: cur().ideas.filter((x) => x.id !== idea.id) }, { text: 'Guion preparado', detail: idea.title })
      return id
    },
    dropIdea: (idea: Idea) => set({ ideas: cur().ideas.filter((x) => x.id !== idea.id) }, { text: 'Idea descartada', detail: idea.title }),
    addIdea(title: string) {
      const idea: Idea = {
        id: uid('idea'), title, hook: title, why: 'La habéis apuntado vosotros.', signal: 'vuestra', nets: ['linkedin', 'instagram'], format: 'vertical', interest: 'vender',
        lines: [[title, title, 'A cámara, plano corto.', 'charla'], ['[La situación que reconoce quien vende]', '[Situación]', 'Uno vende, el otro hace de cliente.', 'taller'], ['[Una sola idea del método]', '[La idea]', 'A cámara.', 'ruta'], ['[Un ejemplo a dos voces]', '[El ejemplo]', 'A dos voces.', 'manos']],
      }
      set({ ideas: [idea, ...cur().ideas] }, { text: 'Idea apuntada', detail: title })
    },
    addMedia: (m: Omit<Media, 'id'>): Media => {
      const item = { ...m, id: uid('foto') }
      set({ media: [item, ...cur().media] })
      return item
    },
    setAuto: (key: AutoKey, on: boolean) => set({ auto: { ...cur().auto, [key]: on } }),
    togglePause(id: string, title: string) {
      const on = cur().paused.includes(id)
      set({ paused: on ? cur().paused.filter((x) => x !== id) : [...cur().paused, id] }, { text: on ? 'Correo activado' : 'Correo en pausa', detail: title })
    },
    setSubject: (key: string, value: string) => set({ subjects: { ...cur().subjects, [key]: value } }),
    setCampaign: (id: string, patch: Partial<Campana>, msg?: { text: string; detail?: string }) => set({ campaigns: cur().campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)) }, msg),
    addCampaign(c: Pick<Campana, 'name' | 'platform' | 'form' | 'budget'>) {
      set({ campaigns: [{ ...c, id: uid('campana'), status: 'activa', desde: 0, base: { spend: 0, imp: 0, clicks: 0, leads: 0, clients: 0 } }, ...cur().campaigns] }, { text: 'Campaña creada (simulada)', detail: c.name })
    },
    setForm: (id: string, patch: Partial<Formulario>, msg?: { text: string; detail?: string }) => set({ forms: cur().forms.map((f) => (f.id === id ? { ...f, ...patch } : f)) }, msg),
    addForm(f: Omit<Formulario, 'id'>): string {
      const id = uid('formulario')
      set({ forms: [...cur().forms, { ...f, id }] }, { text: 'Formulario creado', detail: f.name })
      return id
    },
    addLead(l: Pick<Lead, 'name' | 'email' | 'phone' | 'interest' | 'consent' | 'net'>, form?: Formulario, answers?: string[]) {
      const row: Lead = { ...l, id: uid('lead'), pieceId: null, at: new Date().toISOString(), status: 'nuevo', product: form?.service ?? SERVICIO_DE[l.interest], ...(form && { form: form.id === 'ebook' ? undefined : form.id, formName: form.name, answers }) }
      set({ leads: [row, ...cur().leads], added: [row, ...cur().added] }, { text: 'Contacto nuevo', detail: `${l.name}. ${l.consent ? 'Con permiso para recibir ofertas.' : form && form.flow !== 'ebook' ? 'Solo se le contesta a lo que ha pedido.' : 'Solo recibe el ebook.'}` })
    },
    setLead: (id: string, status: Lead['status'], msg: { text: string; detail?: string }) => set({ leads: cur().leads.map((l) => (l.id === id ? { ...l, status, stage: undefined } : l)) }, msg),
    addManual(l: Pick<Lead, 'name' | 'email' | 'phone' | 'consent'> & { product: Servicio; deal?: Partial<Deal>; ownerId: string }) {
      const { ownerId, ...rest } = l
      set({ leads: [{ ...rest, ficha: { ownerId, ownerIds: [ownerId] }, id: uid('lead'), net: 'linkedin', pieceId: null, interest: 'vender', manual: true, at: new Date().toISOString(), status: 'nuevo' }, ...cur().leads] }, { text: 'Lead añadido', detail: l.name })
    },
    setProduct: (id: string, product: Servicio) => set({ leads: cur().leads.map((l) => (l.id === id ? { ...l, product } : l)) }, { text: 'Interés cambiado', detail: cur().products.find((p) => p.id === product)?.name }),
    /** Guarda en el lead lo que se hace en su ficha: notas, chat, tareas, llamadas… */
    saveLead: (id: string, patch: Record<string, unknown>, text: string) => set({ leads: cur().leads.map((l) => (l.id === id ? { ...l, ficha: { ...l.ficha, ...patch } } : l)) }, { text }),
    /** Cambia la etapa (queda en la actividad) o los datos de la venta. */
    moveLead(id: string, stage: LeadStage | undefined, meId: string, patch: Partial<Deal> = {}, text?: string) {
      const l = cur().leads.find((x) => x.id === id)!
      const at = new Date().toISOString()
      const { nextStep: _, ...kept } = l.deal ?? {}
      const next: Lead = !stage ? { ...l, deal: { ...l.deal, ...patch } } : {
        // El siguiente paso era de la etapa anterior.
        ...l, stage, status: STATUS_OF[stage], deal: { ...kept, ...patch, updatedAt: at },
        log: [{ id: uid('log'), at, actorId: meId, kind: 'cliente', text: `Pasó a «${leadStageLabel(stage)}»`, orgId: id }, ...(l.log ?? [])],
      }
      set({ leads: cur().leads.map((x) => (x.id === id ? next : x)) }, stage ? { text: `Lead en «${leadStageLabel(stage)}»`, detail: l.name } : { text: text ?? 'Guardado', detail: l.name })
    },
  }
}
export type Trafico = ReturnType<typeof useTrafico>
