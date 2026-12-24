import { IA } from '@/nombre-asistente'
import { ArrowLeft, BellOff, Ellipsis, FileText, Hash, Headphones, Info, Lock, LogOut, Pencil, Sparkles, Star, UserPlus, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar, AvatarStack, EmptyState, ProjectLink } from '@/components/shared'
import { ToastSlot } from '@/components/toast'
import { toast } from '@/components/toast'
import { ActionMenu, Badge, Button, Input, Textarea } from '@/components/ui'
import { toDay } from '@/data/build'
import { type Conv, dmId, type Msg, parseWhen, type SlackFile } from '@/data/slack-extra'
import type { Message } from '@/data/types'
import { TASK_STATUS } from '@/lib/constants'
import { daysFromToday, fmtDate, fmtWhen, plural } from '@/lib/format'
import { channelMessages, channelOf, personOf, projectOf, projectTasks } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { SlackScope, useSlack } from '@/state/slack'
import { Composer } from './Composer'
import { TareaDialog } from './Dialogos'
import { Archivos, Mensaje } from './Mensaje'
import { Texto } from './Texto'
import { convLabel, dayTitle, isUnread, plainText } from './util'
import { InvitarDialog } from './Ventanas'

/** Un canal o un directo: mensajes, hilo al lado, lienzo, lista, archivos y fijados. */
export interface ChannelViewProps {
  channelId: string
  /** 'completo' en la pantalla Slack; 'incrustado' en la pestaña Slack de un proyecto (sin cabecera de canal, alto limitado). */
  variant?: 'completo' | 'incrustado'
  /** Mensaje que se resalta y al que se desplaza al abrir (desde una mención). */
  highlightId?: string
  /** Abre también el hilo de ese mensaje. */
  openThread?: boolean
  className?: string
}
type Tab = 'mensajes' | 'lienzo' | 'lista' | 'archivos' | 'fijados'
type Panel = { kind: 'hilo'; id: string } | { kind: 'persona'; id: string } | { kind: 'detalles' } | { kind: 'resumen' } | null

/** Para la ficha de proyecto: el canal con todo lo de Slack. */
export const CanalDeProyecto = (p: ChannelViewProps) => <SlackScope><ChannelView {...p} /></SlackScope>

export function ChannelView({ channelId, highlightId, ...rest }: ChannelViewProps) {
  const { ds } = useHub()
  const channel = channelOf(ds, channelId) as Conv | undefined
  if (!channel) return <div className="grid place-items-center bg-card p-6"><EmptyState title="Esta conversación no está aquí" text="Puede ser privada o de otra empresa. Elige una de la lista." /></div>
  // Otro canal u otro mensaje buscado: se abre de cero.
  return <Canal key={`${channelId} ${highlightId ?? ''}`} channel={channel} highlightId={highlightId} {...rest} />
}

function Canal({ channel, variant = 'completo', highlightId, openThread, className }: Omit<ChannelViewProps, 'channelId'> & { channel: Conv }) {
  const { ds, me, readAt, actions } = useHub()
  const sl = useSlack()
  const go = useNavigate()
  const messages = channelMessages(ds, channel.id) as Msg[]
  const list = useRef<HTMLDivElement>(null)
  // Se guarda al abrir: la línea "Nuevos" sigue ahí aunque el canal ya cuente como leído.
  const [firstNew] = useState(() => { const from = sl.my.unreadFrom[channel.id]; return messages.find((m) => (from ? m.at > from : isUnread(m, me.id, readAt[channel.id])))?.id })
  const target = highlightId && messages.find((m) => m.id === highlightId || m.replies.some((r) => r.id === highlightId))?.id
  const [tab, setTab] = useState<Tab>('mensajes')
  const [panel, setPanel] = useState<Panel>(openThread && target ? { kind: 'hilo', id: target } : null)
  const [editing, setEditing] = useState<string | null>(null)
  const [invite, setInvite] = useState(false)
  const [task, setTask] = useState<Message | null>(null)

  // Leído al abrir y cuando llega algo nuevo. «Marcar como no leído» dura hasta volver a entrar.
  useEffect(() => { actions.markRead(channel.id) }, [channel.id, messages.length])
  // Al abrir: al mensaje buscado o al último. Solo se mueve la lista, no la página.
  useEffect(() => {
    const el = list.current
    if (!el) return
    const row = target ? el.querySelector<HTMLElement>(`[data-mensaje="${target}"]`) : null
    el.scrollTop = row ? row.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 72 : el.scrollHeight
  }, [target, tab])
  const count = useRef(messages.length)
  useEffect(() => {
    if (messages.length > count.current && list.current) list.current.scrollTop = list.current.scrollHeight
    count.current = messages.length
  }, [messages.length])
  // Si la lista cambia de alto (sale un aviso, crece la caja), el último mensaje sigue a la vista.
  const atEnd = useRef(true)
  useEffect(() => {
    const el = list.current
    if (!el) return
    const watch = new ResizeObserver(() => { if (atEnd.current) el.scrollTop = el.scrollHeight })
    watch.observe(el)
    return () => watch.disconnect()
  }, [tab])

  const member = channel.memberIds.includes(me.id)
  const starred = sl.my.starred.includes(channel.id), muted = sl.my.muted.includes(channel.id)
  const project = projectOf(ds, channel.projectId)
  const pins = [...messages].filter((m) => sl.pins[channel.id]?.includes(m.id))
  const files = messages.flatMap((m) => [m, ...m.replies] as Msg[]).filter((m) => m.files?.length)
  const full = variant === 'completo'
  const huddle = sl.huddle?.convId === channel.id && sl.huddle.byId === me.id

  const post = (text: string, f: SlackFile[], threadOf?: string) => (f.length ? sl.post(channel.id, text, { files: f, threadOf }) : actions.sendMessage(channel.id, text, { threadOf }))
  const command = (name: string, arg: string): boolean => {
    const say = (t: string) => (toast(t), true)
    switch (name) {
      case 'recordar': { if (!arg.trim()) return say('Escribe qué quieres recordar'); const r = parseWhen(plainText(ds, arg)); sl.remind(r.text || 'Recordatorio', r.at); return true }
      case 'tarea': if (!arg.trim()) return say('Escribe la tarea'); setTask({ id: `cmd-${Date.now()}`, channelId: channel.id, authorId: me.id, at: new Date().toISOString(), text: arg, mentions: [], replies: [] }); return true
      case 'resumen': setPanel({ kind: 'resumen' }); return true
      case 'estado': { const e = arg.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u); sl.status(arg.trim() ? { emoji: e?.[1] ?? '💬', text: (e ? e[2] : arg).trim() || 'Ocupado', until: null } : null); return true }
      case 'reunion': sl.huddleStart(channel.id); return true
      case 'invitar': { if (channel.dm) return say('Esto es un mensaje directo'); const ids = [...arg.matchAll(/@\{([\w-]+)\}/g)].map((x) => x[1]); if (ids.length) sl.join(channel.id, ids); else setInvite(true); return true }
      case 'tema': if (channel.dm) return say('Un mensaje directo no tiene tema'); sl.topic(channel.id, plainText(ds, arg)); return true
      case 'silenciar': sl.mute(channel.id); return true
      case 'salir': if (channel.dm) return say('De un mensaje directo no se sale'); sl.leave(channel.id, me.id); go('/slack'); return true
      default: return say(`No existe /${name}`)
    }
  }
  const editLast = () => { const last = [...messages].reverse().find((m) => m.authorId === me.id); if (last) setEditing(last.id) }
  const person = (id: string) => setPanel({ kind: 'persona', id })
  const tabs: [Tab, string][] = [['mensajes', 'Mensajes'], ['lienzo', 'Lienzo'], ...(project ? [['lista', 'Lista'] as [Tab, string]] : []), ['archivos', 'Archivos'], ['fijados', `Fijados${pins.length ? ` ${pins.length}` : ''}`]]
  const other = channel.dm && channel.memberIds.length === 2 ? personOf(ds, channel.memberIds.find((x) => x !== me.id)) : undefined
  const thread = panel?.kind === 'hilo' ? messages.find((m) => m.id === panel.id) : undefined
  const round = 'grid size-9 shrink-0 place-items-center rounded-lg text-soft hover:bg-muted hover:text-primary'

  return (
    <section aria-label={`${channel.dm ? 'Mensajes con' : 'Canal'} ${channel.name}`} className={cn('relative flex min-w-0 overflow-hidden bg-card', !full && 'h-[min(40rem,76dvh)] rounded-xl border shadow-card', className)}>
      <div className="flex min-w-0 flex-1 flex-col">
        {full && (
          <header className="flex items-center gap-1 border-b px-4 py-2.5 lg:pl-5">
            <Link to="/slack?vista=lista" aria-label="Volver a las conversaciones" className="-ml-2 grid size-9 place-items-center rounded-lg text-soft hover:bg-muted lg:hidden"><ArrowLeft size={19} /></Link>
            {other && <button type="button" aria-label={`Perfil de ${other.name}`} onClick={() => person(other.id)} className="mr-2 rounded-full"><Avatar person={other} size={34} /></button>}
            <div className="min-w-0 flex-1">
              <h2 className="flex items-center gap-1 text-base">{!channel.dm && (channel.private ? <Lock size={15} className="shrink-0" aria-hidden /> : <Hash size={16} className="shrink-0" aria-hidden />)}<span className="truncate">{channel.name}</span>{muted && <BellOff size={14} className="ml-1 shrink-0 text-muted-foreground" aria-label="Silenciado" />}</h2>
              <p className="truncate text-[13px] text-muted-foreground">{other ? <>{other.role}{sl.mine[other.id]?.status && ` · ${sl.mine[other.id].status!.emoji} ${sl.mine[other.id].status!.text}`}</> : <>{channel.topic || (channel.dm ? 'Grupo' : 'Sin tema')}{channel.projectId && <> · <ProjectLink id={channel.projectId} /></>}</>}</p>
            </div>
            {!other && <button type="button" onClick={() => setPanel({ kind: 'detalles' })} aria-label={`Ver ${plural(channel.memberIds.length, 'miembro')}`} className="mr-1 rounded-lg p-1 hover:bg-muted max-sm:hidden"><AvatarStack ids={channel.memberIds} size={26} /></button>}
            <button type="button" title={starred ? 'Quitar de destacados' : 'Destacar'} aria-label={starred ? 'Quitar de destacados' : 'Destacar'} aria-pressed={starred} onClick={() => sl.star(channel.id)} className={cn(round, 'max-sm:hidden', starred && 'text-primary [&_svg]:fill-current')}><Star size={17} /></button>
            <button type="button" title="Reunión rápida" aria-label="Reunión rápida" aria-pressed={huddle} onClick={() => (huddle ? sl.huddleEnd() : sl.huddleStart(channel.id))} className={cn(round, huddle && 'bg-ok-soft text-ok')}><Headphones size={17} /></button>
            <ActionMenu label="Opciones de la conversación" trigger={<button type="button" className={round}><Ellipsis size={18} /></button>} items={[
              { label: 'Resumir', icon: <Sparkles size={16} />, onSelect: () => setPanel({ kind: 'resumen' }) },
              { label: 'Detalles', icon: <Info size={16} />, onSelect: () => (other ? person(other.id) : setPanel({ kind: 'detalles' })) },
              ...(channel.dm ? [] : [{ label: 'Añadir personas', icon: <UserPlus size={16} />, onSelect: () => setInvite(true) }]),
              { label: starred ? 'Quitar de destacados' : 'Destacar', icon: <Star size={16} />, onSelect: () => sl.star(channel.id) },
              { label: muted ? 'Activar avisos' : 'Silenciar', icon: <BellOff size={16} />, onSelect: () => sl.mute(channel.id) },
              ...(channel.dm || !member ? [] : [{ label: 'Salir del canal', icon: <LogOut size={16} />, onSelect: () => { sl.leave(channel.id, me.id); go('/slack') } }]),
            ]} />
          </header>
        )}
        <div role="group" aria-label="Partes de la conversación" className="flex shrink-0 gap-1 overflow-x-auto border-b px-3 [scrollbar-width:none]">
          {tabs.map(([id, l]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={cn('-mb-px shrink-0 border-b-2 px-2 py-2 text-[13px] font-medium -outline-offset-2', tab === id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>{l}</button>)}
        </div>
        {tab === 'mensajes' && (
          <>
            <div ref={list} onScroll={(e) => { const el = e.currentTarget; atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48 }} tabIndex={0} role="region" aria-label="Mensajes" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 py-3 -outline-offset-2 sm:px-2">
              {!messages.length && <p className="px-3 py-6 text-sm text-soft">{channel.dm ? `Este es el principio de tu conversación con ${channel.name}.` : `Este es el principio de #${channel.name}.`}</p>}
              <ul>
                {messages.map((m, i) => (
                  <li key={m.id}>
                    {(i === 0 || toDay(new Date(messages[i - 1].at)) !== toDay(new Date(m.at))) && <p className="px-3 pt-4 pb-1 text-[13px] font-semibold text-muted-foreground">{dayTitle(m.at)}</p>}
                    {m.id === firstNew && <p className="flex items-center gap-3 px-3 py-1 text-xs font-semibold text-primary"><span className="h-px flex-1 bg-primary/40" />Nuevos</p>}
                    <ul><Mensaje m={m} channel={channel} highlight={m.id === target} editing={editing === m.id} onEdit={setEditing} onThread={() => setPanel({ kind: 'hilo', id: m.id })} onPerson={person} /></ul>
                  </li>
                ))}
              </ul>
            </div>
            <ToastSlot className="px-3 pb-2" />
            <div className="border-t p-3 lg:px-5">
              {!member && <p className="mb-2 flex items-center gap-3 text-[13px] text-muted-foreground">No estás en este canal. Al escribir, te unes.<Button size="sm" variant="outline" onClick={() => sl.join(channel.id, [me.id])}>Unirse</Button></p>}
              <Composer channel={channel} label={`Escribe ${channel.dm ? 'a' : 'en'} ${convLabel(channel)}`} onSend={(t, f) => post(t, f)} onCommand={command} onEditLast={editLast} />
            </div>
          </>
        )}
        {tab === 'lienzo' && <Lienzo channel={channel} />}
        {tab === 'lista' && project && (
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            <p className="mb-3 text-sm text-soft">Las tareas de <ProjectLink id={project.id} />.</p>
            <ul className="divide-y rounded-xl border">{projectTasks(ds, project.id).map((t) => <li key={t.id} className="flex items-center gap-3 px-4 py-2.5 text-sm"><input type="checkbox" aria-label={`Hecha: ${t.title}`} checked={t.status === 'done'} onChange={() => actions.setTaskStatus(t.id, t.status === 'done' ? 'todo' : 'done')} className="size-4 shrink-0 accent-primary" /><span className={cn('min-w-0 flex-1', t.status === 'done' && 'text-muted-foreground line-through')}>{t.title}</span><Badge className="max-sm:hidden">{TASK_STATUS[t.status].label}</Badge><Avatar person={personOf(ds, t.assigneeId)!} size={24} /></li>)}</ul>
          </div>
        )}
        {tab === 'archivos' && (
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {!files.length && !project?.startHere.documents.length && <EmptyState title="Sin archivos" text="Lo que se comparta en la conversación sale aquí." />}
            <ul className="grid gap-4">
              {files.map((m) => <li key={m.id}><p className="text-[13px] text-muted-foreground">{personOf(ds, m.authorId)?.name}, {fmtWhen(m.at)}</p><Archivos m={m} /></li>)}
              {project?.startHere.documents.map((d) => <li key={d.title} className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm"><FileText size={18} className="shrink-0 text-primary" aria-hidden /><span className="min-w-0"><span className="block truncate font-medium">{d.title}</span><span className="block text-xs text-muted-foreground">{personOf(ds, d.byId)?.name}, {fmtDate(d.updated)} · del proyecto</span></span></li>)}
            </ul>
          </div>
        )}
        {tab === 'fijados' && <div className="min-h-0 flex-1 overflow-y-auto p-2">{pins.length ? <ul>{pins.map((m) => <Mensaje key={m.id} m={m} channel={channel} onEdit={setEditing} editing={editing === m.id} onThread={() => setPanel({ kind: 'hilo', id: m.id })} onPerson={person} />)}</ul> : <div className="p-3"><EmptyState title="Nada fijado" text="En un mensaje, «Más acciones» y «Fijar en el canal»." /></div>}</div>}
      </div>

      {thread && (
        <Lado title="Hilo" sub={convLabel(channel)} full={full} onClose={() => setPanel(null)} foot={<Respuesta channel={channel} parent={thread} post={post} />}>
          <ul className="px-1"><Mensaje m={thread} channel={channel} inThread editing={editing === thread.id} onEdit={setEditing} onPerson={person} />
            {thread.replies.length > 0 && <li className="flex items-center gap-3 px-3 py-1 text-xs text-muted-foreground">{plural(thread.replies.length, 'respuesta')}<span className="h-px flex-1 bg-border" /></li>}
            {(thread.replies as Msg[]).map((r) => <Mensaje key={r.id} m={r} channel={channel} inThread highlight={r.id === highlightId} editing={editing === r.id} onEdit={setEditing} onPerson={person} />)}
          </ul>
        </Lado>
      )}
      {panel?.kind === 'persona' && <Persona id={panel.id} full={full} onClose={() => setPanel(null)} />}
      {panel?.kind === 'detalles' && <Detalles channel={channel} full={full} onInvite={() => setInvite(true)} onPerson={person} onClose={() => setPanel(null)} />}
      {panel?.kind === 'resumen' && <Resumen channel={channel} messages={messages} full={full} onThread={(id) => setPanel({ kind: 'hilo', id })} onClose={() => setPanel(null)} />}
      {invite && <InvitarDialog channel={channel} onClose={() => setInvite(false)} />}
      {task && <TareaDialog message={task} onClose={() => setTask(null)} />}
    </section>
  )
}

/** Panel de la derecha. Si no cabe al lado, tapa la conversación. */
function Lado({ title, sub, full, onClose, foot, children }: { title: string; sub?: string; full: boolean; onClose: () => void; foot?: ReactNode; children: ReactNode }) {
  return (
    <aside aria-label={title} className={cn('absolute inset-0 z-20 flex flex-col bg-card', full && 'xl:static xl:w-[24rem] xl:shrink-0 xl:border-l')}>
      <header className="flex items-center gap-2 border-b px-4 py-2.5"><div className="min-w-0 flex-1"><h3 className="text-base">{title}</h3>{sub && <p className="truncate text-[13px] text-muted-foreground">{sub}</p>}</div><button type="button" aria-label="Cerrar el panel" onClick={onClose} className="grid size-9 place-items-center rounded-lg text-soft hover:bg-muted"><X size={18} /></button></header>
      <div className="min-h-0 flex-1 overflow-y-auto py-3">{children}</div>
      {foot && <div className="border-t p-3">{foot}</div>}
    </aside>
  )
}
function Respuesta({ channel, parent, post }: { channel: Conv; parent: Msg; post: (t: string, f: SlackFile[], threadOf?: string) => void }) {
  const [also, setAlso] = useState(false)
  return (
    <>
      <Composer key={parent.id} channel={channel} threadOf={parent.id} label="Responde en el hilo" autoFocus onSend={(t, f) => { post(t, f, parent.id); if (also) post(t, f); setAlso(false) }} />
      <label className="mt-2 flex items-center gap-2 text-[13px] text-soft"><input type="checkbox" checked={also} onChange={(e) => setAlso(e.target.checked)} className="size-4 accent-primary" />Enviar también a {channel.dm ? 'la conversación' : convLabel(channel)}</label>
    </>
  )
}
function Persona({ id, full, onClose }: { id: string; full: boolean; onClose: () => void }) {
  const { ds, me } = useHub()
  const sl = useSlack()
  const p = personOf(ds, id)!
  const st = sl.mine[id]?.status
  return (
    <Lado title="Perfil" full={full} onClose={onClose}>
      <div className="px-5">
        <Avatar person={p} size={72} />
        <p className="font-heading mt-3 text-lg font-semibold">{p.name}</p>
        <p className="text-sm text-soft">{p.role}</p>
        {st && <p className="mt-2 text-sm">{st.emoji} {st.text}</p>}
        <p className="mt-3 flex items-center gap-2 text-sm"><span className={cn('size-2.5 rounded-full', p.availability === 'disponible' ? 'bg-ok' : 'bg-input')} />{p.availability === 'disponible' ? 'Disponible' : p.availability === 'vacaciones' ? 'De vacaciones' : 'Fuera parte del día'}</p>
        {id !== me.id && <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" asChild><Link to={`/slack?canal=${dmId(me.id, id)}`}>Mensaje</Link></Button><Button size="sm" variant="outline" onClick={() => sl.huddleStart(dmId(me.id, id))}><Headphones size={14} aria-hidden />Reunión rápida</Button></div>}
        <h4 className="mt-6 font-sans text-[13px] font-medium tracking-normal text-muted-foreground">Ahora</h4>
        <p className="text-sm">{p.now}</p>
      </div>
    </Lado>
  )
}
function Detalles({ channel, full, onInvite, onPerson, onClose }: { channel: Conv; full: boolean; onInvite: () => void; onPerson: (id: string) => void; onClose: () => void }) {
  const { ds, me } = useHub()
  const sl = useSlack()
  const [topic, setTopic] = useState(channel.topic)
  return (
    <Lado title="Detalles" sub={convLabel(channel)} full={full} onClose={onClose}>
      <div className="grid gap-5 px-5 text-sm">
        {!channel.dm && <form onSubmit={(e) => { e.preventDefault(); sl.topic(channel.id, topic.trim()) }}><label className="text-[13px] font-medium text-soft">Tema<Input value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-1 font-normal" /></label>{topic.trim() !== channel.topic && <Button size="sm" type="submit" className="mt-2">Guardar</Button>}</form>}
        <div>
          <p className="flex items-center justify-between text-[13px] font-medium text-soft">{plural(channel.memberIds.length, 'miembro')}{!channel.dm && <Button size="sm" variant="ghost" onClick={onInvite}><UserPlus size={14} aria-hidden />Añadir</Button>}</p>
          <ul className="mt-1">{channel.memberIds.map((id) => { const p = personOf(ds, id)!; return <li key={id} className="flex items-center gap-2.5 py-1.5"><button type="button" onClick={() => onPerson(id)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left"><Avatar person={p} size={28} /><span className="truncate font-medium">{p.name}{id === me.id && ' (tú)'}</span></button>{!channel.dm && id !== me.id && <button type="button" aria-label={`Quitar a ${p.name}`} onClick={() => sl.leave(channel.id, id)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><X size={14} /></button>}</li> })}</ul>
        </div>
      </div>
    </Lado>
  )
}
/** Lo importante de la última semana, sacado de los propios mensajes. */
function Resumen({ channel, messages, full, onThread, onClose }: { channel: Conv; messages: Msg[]; full: boolean; onThread: (id: string) => void; onClose: () => void }) {
  const { ds, me } = useHub()
  const week = messages.filter((m) => daysFromToday(m.at) >= -7)
  const groups: [string, Msg[]][] = [
    ['Espera tu respuesta', week.filter((m) => m.mentions.includes(me.id) && !m.replies.some((r) => r.authorId === me.id))],
    ['Preguntas sin contestar', week.filter((m) => m.text.includes('?') && !m.replies.length && !m.mentions.includes(me.id) && m.authorId !== me.id)],
    ['Con tarea', week.filter((m) => m.linkedTaskId)],
  ]
  return (
    <Lado title="Resumen" sub="Últimos 7 días" full={full} onClose={onClose}>
      <div className="grid gap-5 px-5 text-sm">
        <p>{week.length ? <>{plural(week.length, 'mensaje')} de {plural(new Set(week.map((m) => m.authorId)).size, 'persona')} en {convLabel(channel)}.</> : 'No ha habido mensajes esta semana.'}</p>
        {groups.filter(([, l]) => l.length).map(([t, l]) => <section key={t}><h4 className="font-sans text-[13px] font-semibold tracking-normal text-primary">{t}</h4><ul className="mt-1.5 grid gap-2">{l.map((m) => <li key={m.id}><button type="button" onClick={() => onThread(m.id)} className="w-full rounded-lg border px-3 py-2 text-left hover:bg-muted"><span className="block text-xs text-muted-foreground">{personOf(ds, m.authorId)?.name}, {fmtWhen(m.at)}</span><span className="line-clamp-2">{plainText(ds, m.text)}</span></button></li>)}</ul></section>)}
        <p className="text-[13px] text-muted-foreground">Lo prepara {IA.el} con los mensajes de la conversación.</p>
      </div>
    </Lado>
  )
}
/** Documento de la conversación: títulos, listas y casillas. */
function Lienzo({ channel }: { channel: Conv }) {
  const { ds } = useHub()
  const sl = useSlack()
  const text = sl.canvas[channel.id] ?? ''
  const [draft, setDraft] = useState<string | null>(null)
  const check = (line: number) => sl.writeCanvas(channel.id, text.split('\n').map((l, i) => (i !== line ? l : l.startsWith('- [x]') ? l.replace('- [x]', '- [ ]') : l.replace('- [ ]', '- [x]'))).join('\n'))
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-5">
      <div className="mx-auto max-w-3xl">
        {draft !== null ? (
          <>
            <Textarea autoFocus aria-label="Texto del lienzo" rows={14} value={draft} onChange={(e) => setDraft(e.target.value)} className="font-mono text-[13px] max-lg:text-base" />
            <p className="mt-2 text-[13px] text-muted-foreground"># Título · - lista · - [ ] casilla · *negrita*</p>
            <div className="mt-3 flex gap-2"><Button size="sm" onClick={() => { sl.writeCanvas(channel.id, draft.trim()); setDraft(null) }}>Guardar</Button><Button size="sm" variant="ghost" onClick={() => setDraft(null)}>Cancelar</Button></div>
          </>
        ) : text ? (
          <><div className="mb-2 flex justify-end"><Button size="sm" variant="outline" onClick={() => setDraft(text)}><Pencil size={14} aria-hidden />Editar</Button></div><Texto text={text} onCheck={check} className="text-[15px] leading-relaxed" /></>
        ) : (
          <EmptyState title="El lienzo está vacío" text="Un documento de la conversación: acuerdos, enlaces y cosas por hacer." action={<Button onClick={() => setDraft(`# ${channel.dm ? 'Notas' : plainText(ds, channel.topic) || channel.name}\n\n## Acuerdos\n- \n\n## Por hacer\n- [ ] `)}>Empezar</Button>} />
        )}
      </div>
    </div>
  )
}
