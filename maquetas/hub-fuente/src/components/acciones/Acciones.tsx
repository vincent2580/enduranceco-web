/** Una sola ventana para crear y editar, y una tarjeta para verlo. Se abren desde cualquier pantalla con useAbrir(). */
import { Bell, CalendarClock, CalendarDays, CalendarSearch, Check, ChevronDown, Clock, Copy, CornerDownRight, FolderKanban, Hash, ListTodo, Lock, type LucideIcon, Mail, MapPin, NotebookPen, Pencil, Phone, Plus, Repeat, Trash2, Users, Video, X } from 'lucide-react'
import { createContext, type FormEvent, type ReactNode, useContext, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Avatar, AvatarStack } from '@/components/shared'
import { toast } from '@/components/toast'
import { Badge, Button, Input, Textarea } from '@/components/ui'
import { toDay } from '@/data/build'
import type { Day } from '@/data/types'
import { plural } from '@/lib/format'
import { personOf, projectOf, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { atTime, clashes, firstFree, hhmm, holiday, NOTICES, useEvents } from '@/pages/calendario/util'
import { addDay, dealsOf, endTime, isLate, type Item, type Kind, KINDS, newId, openDeal, useAcciones, whenText } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'
import { chip, type Sitio, Ventana } from './Ventana'

export const KIND_ICON: Record<Kind, LucideIcon> = { tarea: ListTodo, reunion: Users, llamada: Phone, video: Video, visita: MapPin, evento: CalendarDays, reservado: CalendarClock }
interface Extra { messageId?: string; sitio?: Sitio }
interface Edit extends Extra { item: Item; isNew: boolean; fixed: boolean }
interface Abrir {
  /** `sitio`: dónde se ha pulsado. La ventana sale al lado; sin él, en el centro. */
  abrir: (id: string, sitio?: Sitio) => void
  /** Ventana nueva con lo que ya se sabe. Sin datos, los pone la pantalla en la que se está. */
  crear: (base?: Partial<Item>, extra?: Extra) => void
}
const Ctx = createContext<Abrir | null>(null)
export const useAbrir = (): Abrir => useContext(Ctx)!

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
/** Tipo según lo que se escribe, mientras no se elija a mano. */
const PISTAS: [Kind, RegExp][] = [
  ['tarea', /^(preparar|enviar|mandar|hacer|revisar|escribir|crear|terminar|corregir|actualizar|comprar|reunir)\b/], ['video', /\b(videollamada|meet|zoom|teams)\b/], ['llamada', /\b(llamar|llamada)\b/],
  ['visita', /\b(visita|visitar)\b/], ['evento', /\b(evento|feria|charla|taller|jornada)\b/], ['reunion', /\b(reunion|reunirse|cita|presentacion|demostracion)\b/],
]
const REPEAT = [['0', 'No se repite'], ['1', 'Cada día'], ['5', 'De lunes a viernes'], ['7', 'Cada semana'], ['14', 'Cada dos semanas']]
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
  const evs = useEvents()
  const [f, setF] = useState(edit.item)
  const [touched, setTouched] = useState(edit.fixed || !edit.isNew)
  const [timed, setTimed] = useState(!edit.isNew || !!edit.item.time)
  const [subs, setSubs] = useState('')
  const [guests, setGuests] = useState(edit.item.guests?.join(', ') ?? '')
  const [repeat, setRepeat] = useState('0')
  const [all, setAll] = useState(false)
  const [more, setMore] = useState(!!(edit.item.note || edit.item.parentId || edit.item.guests?.length || edit.item.private))
  const dirty = useRef(false)
  const set = (p: Partial<Item>) => { dirty.current = true; setF((x) => ({ ...x, ...p })) }
  const today = toDay(new Date())
  const task = f.kind === 'tarea'
  /** Sin tipo, para un día; con tipo, a una hora. */
  const setKind = (kind: Kind) => set({ kind, ...(kind === 'tarea' ? { last: undefined } : {}), ...(timed ? {} : kind === 'tarea' ? { time: undefined } : f.time ? {} : f.day === today ? soon() : { time: '10:00' }) })
  const type = (title: string) => {
    set({ title })
    const hint = touched ? undefined : PISTAS.find(([, re]) => re.test(plain(title)))?.[0]
    if (hint && hint !== f.kind) setKind(hint)
  }
  const setOrg = (orgId: string) => set({ orgId: orgId || undefined, dealId: openDeal(ds, orgId)?.id })
  const setParent = (id: string) => {
    const p = a.find(id)
    set(p ? { parentId: id, orgId: p.orgId, dealId: p.dealId, ...(p.day && task ? { day: p.kind === 'tarea' ? p.day : [addDay(p.day, -1), today].sort().at(-1)! } : {}) } : { parentId: undefined })
  }
  const setDay = (day: Day | null) => set({ day, last: f.last && day && f.last > day ? f.last : undefined })
  const deals = dealsOf(ds, f.orgId)
  const quick: [string, Day][] = [['Hoy', today], ['Mañana', addDay(today, 1)], ['El lunes', nextMonday()], ['En una semana', addDay(today, 7)]]
  const free = () => { const t = firstFree(evs, f.who.length ? f.who : [me.id], f.min, f.id); if (t) { setTimed(true); set({ day: toDay(new Date(t)), time: hhmm(t), last: undefined }) } }
  const hasSubs = !edit.isNew && a.subs(f.id).length > 0
  const later = edit.isNew ? [] : a.later(edit.item)
  const parents = a.items.filter((i) => i.id !== f.id && !i.parentId && !i.done && !i.private && i.kind !== 'reservado' && !isLate(i) && (i.id === f.parentId || i.who.includes(me.id) || (f.orgId && i.orgId === f.orgId)))
  // Un solo aviso: lo que conviene saber de ese momento.
  const at = f.time && f.day ? atTime(f.day, f.time) : null
  const c = at === null ? undefined : clashes(evs, f.who, at, f.min, f.id)[0]
  const warn = !f.who.length ? 'Elige al menos a una persona.' : c ? `${c.id === me.id ? 'Tú ya tienes' : `${personOf(ds, c.id)?.name} ya tiene`} «${c.e.title}» a esa hora.` : at !== null && at + f.min * 60000 < Date.now() ? 'Ese momento ya ha pasado.' : f.day && holiday(f.day) ? `Ese día es festivo: ${holiday(f.day)}.` : ''
  const fine = warn ? '' : at !== null ? (f.who.length > 1 ? 'Todos tienen hueco.' : 'Hueco libre.') : task ? '' : 'Sin hora: ocupa todo el día.'
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!f.title.trim() || !f.who.length) return
    a.save(
      { ...f, title: f.title.trim(), time: f.time || undefined, last: f.time || task ? undefined : f.last, place: f.place?.trim() || undefined, note: f.note?.trim() || undefined, guests: task ? undefined : guests.split(/[,;\s]+/).filter((x) => x.includes('@')) },
      { extraSubs: f.parentId ? [] : subs.split('\n').map((x) => x.trim()).filter(Boolean), meId: me.id, messageId: edit.messageId, repeat, all },
    )
    onClose()
  }
  const flip = (m: number) => set({ notify: f.notify?.includes(m) ? f.notify.filter((x) => x !== m) : [...(f.notify ?? []), m] })
  return (
    <Ventana label={edit.isNew ? 'Crear' : 'Editar'} at={edit.sitio ?? null} dirty={() => dirty.current} onClose={onClose}>
      <form onSubmit={save} autoComplete="off">
        <div className="grid gap-3.5 p-4 pb-3 sm:px-5">
          <div className="flex items-start gap-2">
            <input autoFocus required maxLength={90} aria-label="Título" placeholder="¿Qué hay que hacer?" value={f.title} onChange={(e) => type(e.target.value)} className="h-10 min-w-0 flex-1 border-b-2 border-border bg-transparent font-heading text-xl font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground focus:border-primary" />
            <Button variant="ghost" size="icon-sm" aria-label="Cerrar" onClick={onClose}><X size={17} /></Button>
          </div>
          <div role="group" aria-label="Qué es" className="flex flex-wrap gap-1.5">
            {(Object.keys(KINDS) as Kind[]).filter((k) => k !== 'reservado' || edit.sitio || f.kind === k).map((k) => { const I = KIND_ICON[k]; return <button key={k} type="button" aria-pressed={f.kind === k} onClick={() => { setTouched(true); setKind(k) }} className={cn('inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[13px] font-medium', f.kind === k ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton hover:bg-boton-hover')}><I size={14} aria-hidden />{KINDS[k]}</button> })}
          </div>
          <Linea icon={Clock}>
            <div className="flex flex-wrap gap-2">
              <input type="date" required={!task} aria-label="Día" value={f.day ?? ''} onChange={(e) => setDay(e.target.value || null)} className={cn(control, 'flex-1 basis-32')} />
              <input type="time" aria-label="Hora (opcional)" value={f.time ?? ''} onChange={(e) => { setTimed(true); set({ time: e.target.value || undefined }) }} className={cn(control, 'flex-1 basis-24')} />
              {f.time && <select aria-label="Duración" value={f.min} onChange={(e) => set({ min: Number(e.target.value) })} className={cn(control, 'flex-1 basis-22 px-2')}>{[...new Set([15, 30, 45, 60, 90, 120, 180, 240, f.min])].sort((x, y) => x - y).map((m) => <option key={m} value={m}>{m < 60 ? `${m} min` : `${(m / 60).toLocaleString('es-ES')} h`}</option>)}</select>}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">{quick.map(([l, d]) => <button key={l} type="button" aria-pressed={f.day === d} onClick={() => setDay(d)} className={chip(f.day === d)}>{l}</button>)}{f.time && <button type="button" onClick={free} className={chip(false)}><CalendarSearch size={14} aria-hidden />Primer hueco</button>}</div>
            {(warn || fine) && <p role="status" className={cn('mt-1.5 text-[13px]', warn ? 'font-medium text-warn' : 'text-soft')}>{warn || fine}</p>}
          </Linea>
          <Linea icon={Users}>
            <div role="group" aria-label="Quién" className="flex flex-wrap gap-1.5 py-1">{team(ds).map((p) => { const on = f.who.includes(p.id); return <button key={p.id} type="button" aria-pressed={on} onClick={() => set({ who: on ? f.who.filter((x) => x !== p.id) : [...f.who, p.id] })} className={cn('inline-flex items-center gap-1.5 rounded-full border py-0.5 pr-3 pl-0.5 text-[13px] font-medium', on ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}><Avatar person={p} size={24} />{p.name.split(' ')[0]}</button> })}</div>
          </Linea>
          {(f.kind === 'reunion' || f.kind === 'visita' || f.kind === 'evento') && <Linea icon={MapPin}><input aria-label="Dónde" placeholder="Dónde" maxLength={90} value={f.place ?? ''} onChange={(e) => set({ place: e.target.value })} className={control} /></Linea>}
          {f.kind !== 'reservado' && (
            <Linea icon={FolderKanban}>
              <div className="flex flex-wrap gap-2">
                <select aria-label="Cliente o lead" value={f.orgId ?? ''} onChange={(e) => setOrg(e.target.value)} className={cn(control, 'flex-1 basis-36')}>
                  <option value="">Sin cliente</option>
                  <optgroup label="Clientes">{ds.orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</optgroup>
                  <optgroup label="Leads">{leads.filter((l) => l.status !== 'clientes').map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</optgroup>
                </select>
                {deals.length > 0 && <select aria-label="Oportunidad" value={f.dealId ?? ''} onChange={(e) => set({ dealId: e.target.value || undefined })} className={cn(control, 'flex-1 basis-36')}><option value="">Sin oportunidad</option>{deals.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</select>}
              </div>
            </Linea>
          )}
          {!f.parentId && f.kind !== 'reservado' && <Linea icon={ListTodo}><textarea rows={1} aria-label="Subtareas" placeholder={edit.isNew ? 'Subtareas, una por línea' : 'Añadir subtareas, una por línea'} value={subs} onChange={(e) => { dirty.current = true; setSubs(e.target.value) }} className={cn(control, 'field-sizing-content h-auto min-h-10 resize-none py-2.5')} /></Linea>}
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="inline-flex items-center gap-1 justify-self-start rounded text-sm font-medium text-primary">Más opciones<ChevronDown size={15} className={cn('transition-transform', more && 'rotate-180')} aria-hidden /></button>
          {more && (
            <>
              <Linea icon={NotebookPen}><Textarea rows={2} aria-label="Notas" placeholder="Notas o enlaces" value={f.note ?? ''} onChange={(e) => set({ note: e.target.value })} className="border-transparent bg-muted focus:bg-card" /></Linea>
              {!hasSubs && f.kind !== 'reservado' && <Linea icon={CornerDownRight}><select aria-label="Es subtarea de" value={f.parentId ?? ''} onChange={(e) => setParent(e.target.value)} className={control}><option value="">No es subtarea de otra</option>{parents.map((p) => <option key={p.id} value={p.id}>Para «{p.title}», {whenText(p).toLowerCase()}</option>)}</select>{f.parentId && <p className="mt-1.5 text-[13px] text-soft">Si la otra cambia de día, esta también.</p>}</Linea>}
              {!task && !f.time && <Linea icon={CalendarDays}><label className="flex items-center gap-2 text-sm"><span className="shrink-0">Hasta el</span><input type="date" aria-label="Hasta" min={f.day ?? undefined} value={f.last ?? f.day ?? ''} onChange={(e) => set({ last: e.target.value && f.day && e.target.value > f.day ? e.target.value : undefined })} className={control} /></label></Linea>}
              {f.time && <Linea icon={Bell}><div role="group" aria-label="Avisos" className="flex flex-wrap gap-1.5 pt-1">{NOTICES.map((x) => <button key={x.min} type="button" aria-pressed={!!f.notify?.includes(x.min)} onClick={() => flip(x.min)} className={chip(!!f.notify?.includes(x.min))}>{x.label}</button>)}</div></Linea>}
              {!f.series && !f.parentId && f.day && <Linea icon={Repeat}><select aria-label="Repetir" value={repeat} onChange={(e) => setRepeat(e.target.value)} className={control}>{REPEAT.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Linea>}
              {!task && f.kind !== 'reservado' && <Linea icon={Mail}><Input aria-label="Invitar por correo" value={guests} onChange={(e) => { dirty.current = true; setGuests(e.target.value) }} placeholder="Invitar por correo" className="border-transparent bg-muted" /></Linea>}
              {!task && <Linea icon={Lock}><label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={!!f.private} onChange={(e) => set({ private: e.target.checked || undefined })} className="size-4 accent-primary" />Los demás solo ven «Ocupado»</label></Linea>}
            </>
          )}
          {later.length > 0 && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="size-4 accent-primary" />Cambiar también los siguientes</label>}
        </div>
        <div className="sticky bottom-0 flex justify-end gap-2 border-t bg-card px-4 py-3 sm:px-5"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!f.title.trim() || !f.who.length}>Guardar</Button></div>
      </form>
    </Ventana>
  )
}

const ANSWER = { si: 'Voy', quiza: 'Quizá', no: 'No voy' }
function Tarjeta({ i, sitio, onClose, onEdit, onOpen, onNext }: { i: Item; sitio: Sitio; onClose: () => void; onEdit: (copy?: boolean) => void; onOpen: (id: string) => void; onNext: () => void }) {
  const { ds, me, modules, actions } = useHub()
  const a = useAcciones()
  const [sub, setSub] = useState('')
  const [ask, setAsk] = useState(false)
  const parent = a.parentOf(i)
  const subs = a.subs(i.id)
  const org = a.nameOf(i.orgId)
  const deal = a.dealName(i)
  const project = projectOf(ds, i.projectId)
  const I = KIND_ICON[i.kind]
  const today = toDay(new Date())
  const hidden = !!i.private && !i.who.includes(me.id)
  const later = a.later(i)
  const drop = (next = false) => { a.remove(i, next); onClose() }
  const mine = ds.channels.filter((c) => !c.private && c.memberIds.includes(me.id))
  const channel = modules.slack ? (mine.find((c) => c.projectId && c.projectId === i.projectId) ?? mine.find((c) => i.orgId && projectOf(ds, c.projectId)?.orgId === i.orgId) ?? mine[0]) : undefined
  const share = () => { actions.sendMessage(channel!.id, `${KINDS[i.kind]}: ${i.title}${org ? `, ${org}` : ''}. ${whenText(i)}. ${i.who.filter((w) => w !== me.id).map((w) => `@{${w}}`).join(' ')}`.trim()); onClose() }
  const tool = (label: string, icon: ReactNode, run: () => void) => <Button variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={run}>{icon}</Button>
  return (
    <Ventana label={i.title} at={sitio} onClose={onClose} className="md:w-[26rem]">
      <div className="p-4 sm:px-5">
      <div className="flex items-center gap-0.5">
        <Badge tone="primary" className="mr-auto"><I size={13} aria-hidden />{hidden ? 'Privado' : KINDS[i.kind]}</Badge>
        {!hidden && (
          <>
            {channel && i.kind !== 'reservado' && tool(`Avisar en #${channel.name}`, <Hash size={16} />, share)}
            {tool('Editar', <Pencil size={16} />, () => onEdit())}
            {tool('Duplicar', <Copy size={16} />, () => onEdit(true))}
            {(i.from !== 'proyecto' || i.day) && tool(i.from === 'proyecto' ? 'Quitar la fecha' : 'Borrar', <Trash2 size={16} />, () => (later.length ? setAsk(true) : drop()))}
          </>
        )}
        {tool('Cerrar', <X size={17} />, onClose)}
      </div>
      <h2 className={cn('mt-2 mb-3 text-xl', i.done && i.kind === 'tarea' && 'text-muted-foreground line-through')}>{i.title}</h2>
      {ask && <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-bad-soft p-2.5 text-sm"><span className="w-full font-medium">¿Qué borro?</span><Button size="sm" variant="danger" onClick={() => drop()}>Solo esta</Button><Button size="sm" variant="danger" onClick={() => drop(true)}>Esta y las siguientes</Button></div>}
      <div className="grid gap-2.5 text-sm">
        <Linea top icon={Clock}><span className={cn('tnum', isLate(i) && 'font-medium text-bad')}>{whenText(i)}{i.time && ` a ${endTime(i)}`}</span>{i.series && <span className="block text-[13px] text-soft">Se repite</span>}</Linea>
        {org && <Linea top icon={FolderKanban}><Link to={a.isLead(i.orgId) ? `/leads/${i.orgId}` : `/clientes/${i.orgId}`} onClick={onClose} className="font-medium text-primary hover:underline">{org}</Link>{deal && <span className="block text-[13px] text-soft">{deal}</span>}{project && <Link to={`/proyectos/${project.id}`} onClick={onClose} className="block text-[13px] text-primary hover:underline">Proyecto: {project.name}</Link>}</Linea>}
        {parent && <Linea top icon={CornerDownRight}><button type="button" onClick={() => onOpen(parent.id)} className="text-left font-medium text-primary hover:underline">Para «{parent.title}»</button> <span className="text-[13px] text-soft">{whenText(parent)}</span></Linea>}
        {i.kind === 'video' && !i.done && <Linea top icon={Video}><button type="button" className="font-medium text-primary hover:underline" onClick={() => { onClose(); toast('Videollamada simulada', { detail: 'Aquí se abriría la sala.' }) }}>Unirse a la videollamada</button></Linea>}
        {i.place && <Linea top icon={MapPin}>{i.place}</Linea>}
        <Linea top icon={Users}><span className="flex flex-wrap gap-x-4 gap-y-1.5">{i.who.map((w) => personOf(ds, w)).map((p) => p && <span key={p.id} className="inline-flex items-center gap-1.5"><Avatar person={p} size={22} />{p.name}{i.responses?.[p.id] && i.who.length > 1 && <span className="text-[13px] text-muted-foreground">{ANSWER[i.responses[p.id]]}</span>}</span>)}</span></Linea>
        {!!i.guests?.length && <Linea top icon={Mail}><span className="break-words">{i.guests.join(', ')}</span></Linea>}
        {!!i.notify?.length && i.time && <Linea top icon={Bell}>{NOTICES.filter((x) => i.notify!.includes(x.min)).map((x) => x.label).join(', ')}</Linea>}
        {i.note && <Linea top icon={NotebookPen}><p className="whitespace-pre-wrap">{i.note}</p></Linea>}
        {i.private && <Linea top icon={Lock}>{hidden ? 'Solo se ve que está ocupado.' : 'Los demás solo ven «Ocupado».'}</Linea>}
      </div>
      {!parent && i.kind !== 'reservado' && (!i.done || subs.length > 0) && (
        <section aria-label="Subtareas" className="mt-4 border-t pt-3">
          <h3 className="mb-1 flex min-h-6 items-center justify-between text-sm">Subtareas<Avance id={i.id} /></h3>
          <ul>{subs.map((s) => <li key={s.id} className="flex min-h-10 items-center gap-3 text-sm"><Marcar i={s} size={20} /><button type="button" onClick={() => onOpen(s.id)} className={cn('min-w-0 flex-1 truncate text-left font-medium hover:text-primary', s.done && 'text-muted-foreground line-through')}>{s.title}</button><AvatarStack ids={s.who} size={22} /></li>)}</ul>
          {!i.done && <form onSubmit={(e) => { e.preventDefault(); if (sub.trim()) { a.addSub(i, sub.trim(), me.id); setSub('') } }} className="mt-1 flex gap-1.5"><Input aria-label="Subtarea nueva" placeholder="Añadir subtarea" value={sub} onChange={(e) => setSub(e.target.value)} className="border-transparent bg-muted" /><Button type="submit" variant="ghost" size="icon" aria-label="Añadir" disabled={!sub.trim()}><Plus size={18} /></Button></form>}
        </section>
      )}
      {i.kind !== 'tarea' && !hidden && !i.done && i.who.length > 1 && i.who.includes(me.id) && <div role="group" aria-label="¿Vas a ir?" className="mt-4 flex items-center gap-1.5"><span className="mr-auto text-sm font-medium">¿Vas a ir?</span>{(['si', 'quiza', 'no'] as const).map((k) => <button key={k} type="button" aria-pressed={i.responses?.[me.id] === k} onClick={() => a.respond(i, me.id, k)} className={chip(i.responses?.[me.id] === k)}>{ANSWER[k]}</button>)}</div>}
      {!i.done && !hidden && <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[13px]"><span className="mr-1 font-medium">Pasar a</span>{([['Mañana', addDay(today, 1)], ['El lunes', nextMonday()], ['En una semana', addDay(today, 7)]] as [string, Day][]).map(([l, d]) => <button key={l} type="button" onClick={() => a.move(i, { day: d, time: i.time })} className="rounded-full border px-2.5 py-1 font-medium text-soft hover:bg-muted">{l}</button>)}</div>}
      {i.kind !== 'reservado' && <div className="mt-5 flex justify-end gap-2">
        <Button variant={i.done ? 'ghost' : 'default'} onClick={() => a.toggle(i)}>{i.done ? 'Marcar sin hacer' : 'Marcar como hecha'}</Button>
        {i.done && i.orgId && <Button onClick={onNext}>Crear el siguiente paso</Button>}
      </div>}
      </div>
    </Ventana>
  )
}

export function AccionesProvider({ children }: { children: ReactNode }) {
  const { ds, me } = useHub()
  const a = useAcciones()
  const { pathname } = useLocation()
  const [open, setOpen] = useState<{ id: string; sitio: Sitio } | null>(null)
  const [edit, setEdit] = useState<Edit | null>(null)
  const here = (): Partial<Item> => {
    const [, page, id] = pathname.split('/')
    const orgId = page === 'clientes' || page === 'leads' ? id : page === 'proyectos' ? (projectOf(ds, id)?.orgId ?? undefined) : undefined
    return { orgId, dealId: openDeal(ds, orgId)?.id, ...(page === 'calendario' ? { kind: 'reunion', ...soon() } : {}) }
  }
  const value = useMemo<Abrir>(() => ({
    abrir: (id, sitio = null) => { setEdit(null); setOpen({ id, sitio }) },
    crear: (base, extra) => {
      const b = base ?? here()
      setOpen(null)
      setEdit({ isNew: true, fixed: false, ...extra, item: { id: newId(), kind: 'tarea', title: '', day: toDay(new Date()), min: 30, who: [me.id], ownerId: me.id, responses: { [me.id]: 'si' }, done: false, from: 'propia', ...b, dealId: b.dealId ?? openDeal(ds, b.orgId)?.id } })
    },
  }), [ds, me.id, pathname])
  const i = a.find(open?.id)
  return (
    <Ctx.Provider value={value}>
      {children}
      {i && <Tarjeta key={i.id} i={i} sitio={open!.sitio} onClose={() => setOpen(null)} onOpen={(id) => setOpen({ id, sitio: open!.sitio })} onNext={() => value.crear({ kind: i.kind, time: i.time, day: addDay(toDay(new Date()), 7), who: i.who, orgId: i.orgId, dealId: i.dealId })}
        onEdit={(copy) => { setOpen(null); setEdit({ item: copy ? { ...i, id: newId(), from: 'propia', done: false, series: undefined, responses: { [me.id]: 'si' } } : i, isNew: !!copy, fixed: true, sitio: open!.sitio }) }} />}
      {edit && <Editor key={edit.item.id} edit={edit} onClose={() => setEdit(null)} />}
    </Ctx.Provider>
  )
}
