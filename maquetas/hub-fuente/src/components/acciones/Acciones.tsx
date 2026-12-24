/** Una sola ventana para crear y editar, y una tarjeta para verlo. Se abren desde cualquier pantalla con useAbrir(). */
import { CalendarDays, Check, ChevronDown, Clock, Copy, CornerDownRight, FolderKanban, Hash, ListTodo, type LucideIcon, MapPin, NotebookPen, Pencil, Phone, Plus, Trash2, Users, Video } from 'lucide-react'
import { createContext, type FormEvent, type ReactNode, useContext, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Avatar, AvatarStack } from '@/components/shared'
import { Badge, Button, Dialog, Input, Textarea } from '@/components/ui'
import { toDay } from '@/data/build'
import type { Day } from '@/data/types'
import { plural } from '@/lib/format'
import { personOf, projectOf, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { addDay, dealsOf, endTime, isLate, type Item, type Kind, KINDS, newId, openDeal, startOf, useAcciones, whenText } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'

export const KIND_ICON: Record<Kind, LucideIcon> = { tarea: ListTodo, reunion: Users, llamada: Phone, video: Video, visita: MapPin, evento: CalendarDays }
interface Edit { item: Item; isNew: boolean; fixed: boolean; messageId?: string }
interface Abrir {
  abrir: (id: string) => void
  /** Ventana nueva con lo que ya se sabe. Sin datos, los pone la pantalla en la que se está. */
  crear: (base?: Partial<Item>, messageId?: string) => void
}
const Ctx = createContext<Abrir | null>(null)
export const useAbrir = (): Abrir => useContext(Ctx)!

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
/** Tipo según lo que se escribe, mientras no se elija a mano. */
const PISTAS: [Kind, RegExp][] = [
  ['tarea', /^(preparar|enviar|mandar|hacer|revisar|escribir|crear|terminar|corregir|actualizar|comprar|reunir)\b/], ['video', /\b(videollamada|meet|zoom|teams)\b/], ['llamada', /\b(llamar|llamada)\b/],
  ['visita', /\b(visita|visitar)\b/], ['evento', /\b(evento|feria|charla|taller|jornada)\b/], ['reunion', /\b(reunion|reunirse|cita|presentacion|demostracion)\b/],
]
const PLACES: Kind[] = ['reunion', 'visita', 'evento']
/** La próxima hora en punto. Si ya es tarde, mañana a las 9:00. */
const soon = (): { day: Day; time: string } => { const h = new Date().getHours() + 1, t = toDay(new Date()); return h > 19 ? { day: addDay(t, 1), time: '09:00' } : { day: t, time: `${String(Math.max(9, h)).padStart(2, '0')}:00` } }
const nextMonday = (): Day => { const t = toDay(new Date()); return addDay(t, (8 - new Date().getDay()) % 7 || 7) }
const control = 'h-10 w-full min-w-0 rounded-lg border border-transparent bg-muted px-3 text-sm text-foreground focus:border-ring focus:bg-card'

function Linea({ icon: I, children, top }: { icon: LucideIcon; children: ReactNode; top?: boolean }) {
  return <div className="grid grid-cols-[1.125rem_minmax(0,1fr)] gap-3"><I size={18} className={cn('text-muted-foreground', top ? 'mt-0.5' : 'mt-2.5')} aria-hidden /><div className="min-w-0">{children}</div></div>
}
export function Avance({ id }: { id: string }) {
  const { total, done } = useAcciones().progress(id)
  return total ? <Badge tone={done === total ? 'ok' : 'warn'} className="tnum">{done} de {plural(total, 'subtarea')}</Badge> : null
}
export function Marcar({ i, size = 22 }: { i: Item; size?: number }) {
  const { toggle } = useAcciones()
  return (
    <button type="button" role="checkbox" aria-checked={i.done} aria-label={`Hecha: ${i.title}`} onClick={() => toggle(i)} style={{ width: size, height: size }} className={cn('relative inline-flex shrink-0 items-center justify-center rounded-full border-2 transition-colors after:absolute after:-inset-2.5', i.done ? 'border-primary bg-primary text-primary-foreground' : 'border-input text-transparent hover:border-primary hover:text-primary')}>
      <Check size={size * 0.62} strokeWidth={3} />
    </button>
  )
}

function Editor({ edit, onClose }: { edit: Edit; onClose: () => void }) {
  const { ds, me } = useHub()
  const { leads } = useTrafico()
  const a = useAcciones()
  const [f, setF] = useState(edit.item)
  const [touched, setTouched] = useState(edit.fixed || !edit.isNew)
  const [timed, setTimed] = useState(!edit.isNew || !!edit.item.time)
  const [subs, setSubs] = useState('')
  const [more, setMore] = useState(!!(edit.item.note || edit.item.parentId))
  const set = (p: Partial<Item>) => setF((x) => ({ ...x, ...p }))
  /** Sin tipo, para un día; con tipo, a una hora. */
  const setKind = (kind: Kind) => set({ kind, ...(timed ? {} : kind === 'tarea' ? { time: undefined } : f.time ? {} : f.day === toDay(new Date()) ? soon() : { time: '10:00' }) })
  const type = (title: string) => {
    set({ title })
    const hint = touched ? undefined : PISTAS.find(([, re]) => re.test(plain(title)))?.[0]
    if (hint && hint !== f.kind) setKind(hint)
  }
  const setOrg = (orgId: string) => set({ orgId: orgId || undefined, dealId: openDeal(ds, orgId)?.id })
  const setParent = (id: string) => {
    const p = a.find(id)
    set(p ? { parentId: id, orgId: p.orgId, dealId: p.dealId, ...(p.day && f.kind === 'tarea' ? { day: p.kind === 'tarea' ? p.day : [addDay(p.day, -1), toDay(new Date())].sort().at(-1)! } : {}) } : { parentId: undefined })
  }
  const deals = dealsOf(ds, f.orgId)
  const today = toDay(new Date())
  const quick: [string, Day][] = [['Hoy', today], ['Mañana', addDay(today, 1)], ['El lunes', nextMonday()], ['En una semana', addDay(today, 7)]]
  const hasSubs = !edit.isNew && a.subs(f.id).length > 0
  const parents = a.items.filter((i) => i.id !== f.id && !i.parentId && !i.done && !isLate(i) && (i.id === f.parentId || i.who.includes(me.id) || i.orgId === f.orgId))
  // Quién tiene ya algo a esa hora.
  const at = f.time && f.day ? startOf(f)!.getTime() : null
  const busy = at === null ? undefined : a.items.find((i) => i.id !== f.id && !i.done && i.time && i.day === f.day && i.who.some((w) => f.who.includes(w)) && startOf(i)!.getTime() < at + f.min * 60000 && startOf(i)!.getTime() + i.min * 60000 > at)
  const who = busy?.who.find((w) => f.who.includes(w))
  const note = !f.who.length ? 'Elige al menos a una persona.' : f.kind !== 'tarea' && !f.time ? 'Sin hora: ocupa todo el día.' : at !== null && at + f.min * 60000 < Date.now() ? 'Ese momento ya ha pasado.' : busy ? `${who === me.id ? 'Tú ya tienes' : `${personOf(ds, who)?.name} ya tiene`} «${busy.title}» a esa hora.` : at !== null ? 'Hueco libre.' : ''
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!f.title.trim() || !f.who.length) return
    a.save({ ...f, title: f.title.trim(), time: f.time || undefined, place: PLACES.includes(f.kind) ? f.place : f.from === 'agenda' ? f.place : undefined }, f.parentId ? [] : subs.split('\n').map((x) => x.trim()).filter(Boolean), me.id, edit.messageId)
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={edit.isNew ? 'Crear' : 'Editar'} className="sm:top-[6vh]">
      <form onSubmit={save} className="grid gap-3.5">
        <input autoFocus required maxLength={90} aria-label="Título" placeholder="¿Qué hay que hacer?" value={f.title} onChange={(e) => type(e.target.value)} className="-mt-2 w-full border-b-2 border-border bg-transparent pb-1.5 font-heading text-xl font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground focus:border-primary" />
        <div role="group" aria-label="Qué es" className="flex flex-wrap gap-1.5">
          {(Object.keys(KINDS) as Kind[]).map((k) => { const I = KIND_ICON[k]; return <button key={k} type="button" aria-pressed={f.kind === k} onClick={() => { setTouched(true); setKind(k) }} className={cn('inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium', f.kind === k ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:bg-muted')}><I size={14} aria-hidden />{KINDS[k]}</button> })}
        </div>
        <Linea icon={Clock}>
          <div className="flex flex-wrap gap-2">
            <input type="date" required aria-label="Día" value={f.day ?? ''} onChange={(e) => set({ day: e.target.value || null })} className={cn(control, 'flex-1 basis-36')} />
            <input type="time" aria-label="Hora (opcional)" value={f.time ?? ''} onChange={(e) => { setTimed(true); set({ time: e.target.value || undefined }) }} className={cn(control, 'flex-1 basis-24')} />
            {f.time && <select aria-label="Duración" value={f.min} onChange={(e) => set({ min: Number(e.target.value) })} className={cn(control, 'flex-1 basis-24')}>{[...new Set([15, 20, 30, 45, 60, 90, 120, 180, f.min])].sort((x, y) => x - y).map((m) => <option key={m} value={m}>{m} min</option>)}</select>}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">{quick.map(([l, d]) => <button key={l} type="button" aria-pressed={f.day === d} onClick={() => set({ day: d })} className={cn('rounded-full border px-2.5 py-1 text-[13px] font-medium', f.day === d ? 'border-primary bg-primary-soft text-primary' : 'text-soft hover:bg-muted')}>{l}</button>)}</div>
          {note && <p aria-live="polite" className={cn('mt-1.5 text-[13px]', note === 'Hueco libre.' || note.startsWith('Sin hora') ? 'text-soft' : 'font-medium text-warn')}>{note}</p>}
        </Linea>
        <Linea icon={Users}>
          <div role="group" aria-label="Quién" className="flex flex-wrap gap-1.5 py-1">{team(ds).map((p) => { const on = f.who.includes(p.id); return <button key={p.id} type="button" aria-pressed={on} onClick={() => set({ who: on ? f.who.filter((x) => x !== p.id) : [...f.who, p.id] })} className={cn('inline-flex items-center gap-1.5 rounded-full border py-0.5 pr-3 pl-0.5 text-[13px] font-medium', on ? 'border-primary bg-primary-soft text-primary' : 'border-input text-soft hover:bg-muted')}><Avatar person={p} size={24} />{p.name.split(' ')[0]}</button> })}</div>
        </Linea>
        {PLACES.includes(f.kind) && <Linea icon={MapPin}><input aria-label="Dónde" placeholder="Dónde" maxLength={90} value={f.place ?? ''} onChange={(e) => set({ place: e.target.value })} className={control} /></Linea>}
        <Linea icon={FolderKanban}>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Cliente o lead" value={f.orgId ?? ''} onChange={(e) => setOrg(e.target.value)} className={cn(control, 'flex-1 basis-40')}>
              <option value="">Sin cliente</option>
              <optgroup label="Clientes">{ds.orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</optgroup>
              <optgroup label="Leads">{leads.filter((l) => l.product).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</optgroup>
            </select>
            {deals.length > 0 && <select aria-label="Oportunidad" value={f.dealId ?? ''} onChange={(e) => set({ dealId: e.target.value || undefined })} className={cn(control, 'flex-1 basis-40')}><option value="">Sin oportunidad</option>{deals.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</select>}
          </div>
        </Linea>
        {!f.parentId && <Linea icon={ListTodo}><textarea rows={1} aria-label="Subtareas" placeholder={edit.isNew ? 'Subtareas, una por línea' : 'Añadir subtareas, una por línea'} value={subs} onChange={(e) => setSubs(e.target.value)} className={cn(control, 'field-sizing-content h-auto min-h-10 resize-none py-2.5')} /></Linea>}
        <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="inline-flex items-center gap-1 justify-self-start rounded text-sm font-medium text-primary">Más opciones<ChevronDown size={15} className={cn('transition-transform', more && 'rotate-180')} aria-hidden /></button>
        {more && (
          <>
            {!hasSubs && <Linea icon={CornerDownRight}><select aria-label="Es subtarea de" value={f.parentId ?? ''} onChange={(e) => setParent(e.target.value)} className={control}><option value="">No es subtarea de otra</option>{parents.map((p) => <option key={p.id} value={p.id}>Para «{p.title}», {whenText(p).toLowerCase()}</option>)}</select>{f.parentId && <p className="mt-1.5 text-[13px] text-soft">Si la otra cambia de día, esta también.</p>}</Linea>}
            <Linea icon={NotebookPen}><Textarea rows={2} aria-label="Notas" placeholder="Notas o enlaces" value={f.note ?? ''} onChange={(e) => set({ note: e.target.value })} className="border-transparent bg-muted focus:bg-card" /></Linea>
          </>
        )}
        <div className="sticky -bottom-5 -mx-5 -mb-5 flex justify-end gap-2 border-t bg-card px-5 py-3 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!f.title.trim() || !f.who.length}>Guardar</Button></div>
      </form>
    </Dialog>
  )
}

function Tarjeta({ i, onClose, onEdit, onOpen, onNext }: { i: Item; onClose: () => void; onEdit: (copy?: boolean) => void; onOpen: (id: string) => void; onNext: () => void }) {
  const { ds, me, modules, actions } = useHub()
  const a = useAcciones()
  const [sub, setSub] = useState('')
  const parent = a.parentOf(i)
  const subs = a.subs(i.id)
  const org = a.nameOf(i.orgId)
  const deal = a.dealName(i)
  const project = projectOf(ds, i.projectId)
  const I = KIND_ICON[i.kind]
  const today = toDay(new Date())
  const mine = ds.channels.filter((c) => !c.private && c.memberIds.includes(me.id))
  const channel = modules.slack ? (mine.find((c) => c.projectId && c.projectId === i.projectId) ?? mine.find((c) => i.orgId && projectOf(ds, c.projectId)?.orgId === i.orgId) ?? mine[0]) : undefined
  const share = () => { actions.sendMessage(channel!.id, `${KINDS[i.kind]}: ${i.title}${org ? `, ${org}` : ''}. ${whenText(i)}. ${i.who.filter((w) => w !== me.id).map((w) => `@{${w}}`).join(' ')}`.trim()); onClose() }
  const tool = (label: string, icon: ReactNode, run: () => void) => <Button variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={run}>{icon}</Button>
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={i.title}>
      <div className="-mt-2 mb-4 flex items-center gap-0.5">
        <Badge tone="primary" className="mr-auto"><I size={13} aria-hidden />{KINDS[i.kind]}</Badge>
        {channel && tool(`Avisar en #${channel.name}`, <Hash size={16} />, share)}
        {tool('Editar', <Pencil size={16} />, () => onEdit())}
        {tool('Duplicar', <Copy size={16} />, () => onEdit(true))}
        {i.from !== 'proyecto' && tool('Borrar', <Trash2 size={16} />, () => { a.remove(i); onClose() })}
      </div>
      <div className="grid gap-2.5 text-sm">
        <Linea top icon={Clock}><span className={cn('tnum', isLate(i) && 'font-medium text-bad')}>{whenText(i)}{i.time && ` a ${endTime(i)}`}</span></Linea>
        {org && <Linea top icon={FolderKanban}><Link to={a.isLead(i.orgId) ? `/leads/${i.orgId}` : `/clientes/${i.orgId}`} onClick={onClose} className="font-medium text-primary hover:underline">{org}</Link>{deal && <span className="block text-[13px] text-soft">{deal}</span>}{project && <Link to={`/proyectos/${project.id}`} onClick={onClose} className="block text-[13px] text-primary hover:underline">Proyecto: {project.name}</Link>}</Linea>}
        {parent && <Linea top icon={CornerDownRight}><button type="button" onClick={() => onOpen(parent.id)} className="text-left font-medium text-primary hover:underline">Para «{parent.title}»</button> <span className="text-[13px] text-soft">{whenText(parent)}</span></Linea>}
        {i.place && <Linea top icon={MapPin}>{i.place}</Linea>}
        <Linea top icon={Users}><span className="flex flex-wrap gap-x-4 gap-y-1.5">{i.who.map((w) => personOf(ds, w)).map((p) => p && <span key={p.id} className="inline-flex items-center gap-1.5"><Avatar person={p} size={22} />{p.name}</span>)}</span></Linea>
        {i.note && <Linea top icon={NotebookPen}><p className="whitespace-pre-wrap">{i.note}</p></Linea>}
      </div>
      {!parent && (!i.done || subs.length > 0) && (
        <section aria-label="Subtareas" className="mt-4 border-t pt-3">
          <h3 className="mb-1 flex min-h-6 items-center justify-between text-sm">Subtareas<Avance id={i.id} /></h3>
          <ul>{subs.map((s) => <li key={s.id} className="flex min-h-10 items-center gap-3 text-sm"><Marcar i={s} size={20} /><button type="button" onClick={() => onOpen(s.id)} className={cn('min-w-0 flex-1 truncate text-left font-medium hover:text-primary', s.done && 'text-muted-foreground line-through')}>{s.title}</button><AvatarStack ids={s.who} size={22} /></li>)}</ul>
          {!i.done && <form onSubmit={(e) => { e.preventDefault(); if (sub.trim()) { a.addSub(i, sub.trim(), me.id); setSub('') } }} className="mt-1 flex gap-1.5"><Input aria-label="Subtarea nueva" placeholder="Añadir subtarea" value={sub} onChange={(e) => setSub(e.target.value)} className="border-transparent bg-muted" /><Button type="submit" variant="ghost" size="icon" aria-label="Añadir" disabled={!sub.trim()}><Plus size={18} /></Button></form>}
        </section>
      )}
      {!i.done && i.day && <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[13px]"><span className="mr-1 font-medium">Pasar a</span>{([['Mañana', addDay(today, 1)], ['El lunes', nextMonday()], ['En una semana', addDay(today, 7)]] as [string, Day][]).map(([l, d]) => <button key={l} type="button" onClick={() => a.move(i, d, i.time)} className="rounded-full border px-2.5 py-1 font-medium text-soft hover:bg-muted">{l}</button>)}</div>}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant={i.done ? 'ghost' : 'default'} onClick={() => a.toggle(i)}>{i.done ? 'Marcar sin hacer' : 'Marcar como hecha'}</Button>
        {i.done && i.orgId && <Button onClick={onNext}>Crear el siguiente paso</Button>}
      </div>
    </Dialog>
  )
}

export function AccionesProvider({ children }: { children: ReactNode }) {
  const { ds, me } = useHub()
  const a = useAcciones()
  const { pathname } = useLocation()
  const [openId, setOpenId] = useState<string | null>(null)
  const [edit, setEdit] = useState<Edit | null>(null)
  const here = (): Partial<Item> => {
    const [, page, id] = pathname.split('/')
    const orgId = page === 'clientes' || page === 'leads' ? id : page === 'proyectos' ? (projectOf(ds, id)?.orgId ?? undefined) : undefined
    return { orgId, dealId: openDeal(ds, orgId)?.id, ...(page === 'calendario' ? { kind: 'reunion', ...soon() } : {}) }
  }
  const value = useMemo<Abrir>(() => ({
    abrir: (id) => { setEdit(null); setOpenId(id) },
    crear: (base, messageId) => {
      const b = base ?? here()
      setOpenId(null)
      setEdit({ isNew: true, fixed: false, messageId, item: { id: newId(), kind: 'tarea', title: '', day: toDay(new Date()), min: 30, who: [me.id], done: false, from: 'propia', ...b, dealId: b.dealId ?? openDeal(ds, b.orgId)?.id } })
    },
  }), [ds, me.id, pathname])
  const i = a.find(openId)
  return (
    <Ctx.Provider value={value}>
      {children}
      {i && <Tarjeta key={i.id} i={i} onClose={() => setOpenId(null)} onOpen={setOpenId} onNext={() => value.crear({ kind: i.kind, time: i.time, day: addDay(toDay(new Date()), 7), who: i.who, orgId: i.orgId, dealId: i.dealId })}
        onEdit={(copy) => { setOpenId(null); setEdit({ item: copy ? { ...i, id: newId(), from: 'propia', done: false } : i, isNew: !!copy, fixed: true }) }} />}
      {edit && <Editor key={edit.item.id} edit={edit} onClose={() => setEdit(null)} />}
    </Ctx.Provider>
  )
}
