import { IA } from '@/nombre-asistente'
import { AlarmClock, Bookmark, BookmarkCheck, Bot, Copy, Ellipsis, FileText, FolderKanban, Forward, ListTodo, MailOpen, MessageSquareReply, Mic, Pencil, Pin, Smile, Sparkles, SquareCheck, Trash2 } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { KIND_ICON, useAbrir } from '@/components/acciones/Acciones'
import { Avatar, AvatarStack } from '@/components/shared'
import { toast } from '@/components/toast'
import { ActionMenu, Badge, Button, Textarea } from '@/components/ui'
import { emojiOf, type Msg, QUICK } from '@/data/slack-extra'
import type { Channel, Message } from '@/data/types'
import { TASK_STATUS } from '@/lib/constants'
import { fmtAgo, fmtTime, fmtWhen, plural } from '@/lib/format'
import { personOf, projectOf, taskOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { openDeal, useAcciones, whenText } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { useSlack } from '@/state/slack'
import { VincularDialog } from './Dialogos'
import { Emojis, Globo } from './Globo'
import { Texto } from './Texto'
import { convLabel, draftFor, encodeAll, encodeMentions, plainText, titleText } from './util'
import { RecordarDialog, ReenviarDialog } from './Ventanas'

const chip = 'inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border bg-card px-1.5 py-0.5 text-xs font-medium text-primary hover:underline'
const accion = 'inline-flex items-center gap-1.5 rounded text-[13px] font-medium text-primary hover:underline'

/** Lo creado con el mensaje, y la tarea y el proyecto enlazados. */
function Enlaces({ m }: { m: Message }) {
  const { ds } = useHub()
  const task = taskOf(ds, m.linkedTaskId), project = projectOf(ds, m.linkedProjectId)
  const a = useAcciones()
  const { abrir } = useAbrir()
  const made = a.find(a.links[m.id])
  const I = made && KIND_ICON[made.kind]
  if (!task && !project && !made) return null
  return (
    <p className="mt-1.5 flex flex-wrap gap-1.5">
      {made && I && <button type="button" onClick={() => abrir(made.id)} className={chip}><I size={12} className="shrink-0" aria-hidden /><span className={cn('truncate', made.done && 'line-through')}>{made.title}</span><span className="shrink-0 font-normal text-muted-foreground">{whenText(made)}</span></button>}
      {task && <Link to={`/proyectos/${task.projectId}`} className={chip} title={task.title}><ListTodo size={12} className="shrink-0" aria-hidden />{task.id}<span className="font-normal text-muted-foreground">{TASK_STATUS[task.status].label}</span></Link>}
      {project && <Link to={`/proyectos/${project.id}`} className={chip}><FolderKanban size={12} className="shrink-0" aria-hidden /><span className="truncate">{project.name}</span></Link>}
    </p>
  )
}
export function Archivos({ m }: { m: Msg }) {
  if (!m.files?.length) return null
  return (
    <div className="mt-1.5 flex flex-wrap gap-2">
      {m.files.map((f) => f.url ? <img key={f.id} src={f.url} alt={f.name} className="max-h-56 max-w-full rounded-lg border object-contain" /> : (
        <span key={f.id} className="flex max-w-72 items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm">{f.kind === 'audio' ? <Mic size={18} className="shrink-0 text-primary" /> : <FileText size={18} className="shrink-0 text-primary" />}<span className="min-w-0"><span className="block truncate font-medium">{f.name}</span><span className="tnum block text-xs text-muted-foreground">{f.note}</span></span></span>
      ))}
    </div>
  )
}

/** Borrador del asistente debajo del mensaje: se lee, se cambia y se aprueba. */
function Borrador({ m, onSend, onDiscard }: { m: Message; onSend: (text: string) => void; onDiscard: () => void }) {
  const { ds, me } = useHub()
  const [text, setText] = useState<string | null>(null)
  // Se prepara una sola vez, al abrirse.
  const [ready] = useState(() => draftFor(ds, m, me.id))
  useEffect(() => {
    const t = setTimeout(() => setText(ready), 700)
    return () => clearTimeout(t)
  }, [ready])
  return (
    <div className="animate-rise mt-2.5 rounded-xl border border-primary/35 bg-primary-soft p-3" role="group" aria-label={`Borrador ${IA.del}`}>
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-primary" aria-live="polite"><Sparkles size={14} aria-hidden />{text === null ? `${IA.El} prepara una respuesta…` : `Respuesta que propone ${IA.el}`}</p>
      {text !== null && (
        <>
          <Textarea autoFocus aria-label="Texto de la respuesta" rows={2} value={text} onChange={(e) => setText(e.target.value)} className="field-sizing-content mt-2 max-lg:text-base" />
          <p className="mt-1 text-xs text-soft">No se envía hasta que lo apruebes.</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button size="sm" disabled={!text.trim()} onClick={() => onSend(encodeMentions(ds, text))}>Aprobar y enviar</Button>
            <Button size="sm" variant="ghost" onClick={onDiscard}>Descartar</Button>
          </div>
        </>
      )}
    </div>
  )
}

type Ventana = 'vincular' | 'reenviar' | 'recordar' | null

/** Un mensaje, en el canal o en un hilo, con todo lo que se puede hacer con él. */
export function Mensaje({ m, channel, highlight, editing, onEdit, onThread, onPerson, inThread }: {
  m: Msg; channel: Channel; highlight?: boolean; editing?: boolean; onEdit: (id: string | null) => void
  /** Abre el hilo. Falta dentro del propio hilo. */
  onThread?: () => void; onPerson: (id: string) => void; inThread?: boolean
}) {
  const { ds, me, actions } = useHub()
  const sl = useSlack()
  const { links, find } = useAcciones()
  const { crear } = useAbrir()
  const linked = !!m.linkedTaskId || !!find(links[m.id])
  /** Se abre con lo que ya se sabe del mensaje: texto, conversación y cliente. */
  const make = () => {
    const orgId = projectOf(ds, m.linkedProjectId ?? channel.projectId)?.orgId ?? undefined
    const t = titleText(ds, m.text)
    crear({ title: t.length > 90 ? `${t.slice(0, 87)}…` : t, orgId, dealId: openDeal(ds, orgId)?.id, note: `${personOf(ds, m.authorId)?.name}, en ${convLabel(channel)}: «${t}»` }, { messageId: m.id })
  }
  const [draft, setDraft] = useState(false)
  const [win, setWin] = useState<Ventana>(null)
  const [text, setText] = useState('')
  useEffect(() => { if (editing) setText(plainText(ds, m.text)) }, [editing])
  const who = personOf(ds, m.authorId)!
  const mine = m.authorId === me.id
  const pinned = sl.pins[m.channelId]?.includes(m.id), saved = sl.my.saved.some((x) => x.id === m.id)
  const status = sl.mine[m.authorId]?.status
  const local = sl.rx[m.id] ?? {}
  const base = Object.fromEntries((m.reactions ?? []).map((r) => [emojiOf(r.label), r.count]))
  const reactions = [...new Set([...Object.keys(base), ...Object.keys(local)])].map((e) => ({ e, n: (base[e] ?? 0) + (local[e]?.length ?? 0), on: !!local[e]?.includes(me.id) })).filter((r) => r.n)
  // Si me nombran y aún no he contestado, el borrador se ofrece sin tener que buscarlo.
  const waiting = m.mentions.includes(me.id) && !m.replies.some((r) => r.authorId === me.id)
  const saveEdit = () => { const t = encodeAll(ds, text).trim(); if (t && t !== m.text) sl.edit(m.id, t); onEdit(null) }
  const copy = () => { navigator.clipboard?.writeText(plainText(ds, m.text)).then(() => toast('Texto copiado'), () => toast('No se ha podido copiar')) }

  const more: { label: string; icon: ReactNode; onSelect: () => void }[] = [
    ...(onThread ? [{ label: 'Responder en hilo', icon: <MessageSquareReply size={16} />, onSelect: onThread }] : []),
    { label: 'Reenviar', icon: <Forward size={16} />, onSelect: () => setWin('reenviar') },
    { label: saved ? 'Quitar de «Más tarde»' : 'Guardar para más tarde', icon: <Bookmark size={16} />, onSelect: () => sl.save(m.id) },
    { label: 'Recordármelo', icon: <AlarmClock size={16} />, onSelect: () => setWin('recordar') },
    ...(linked ? [] : [{ label: 'Crear tarea o acción', icon: <SquareCheck size={16} />, onSelect: make }]),
    { label: 'Vincular a un proyecto', icon: <FolderKanban size={16} />, onSelect: () => setWin('vincular') },
    ...(mine ? [] : [{ label: `Pedir borrador ${IA.al}`, icon: <Sparkles size={16} />, onSelect: () => setDraft(true) }]),
    ...(inThread ? [] : [{ label: pinned ? 'Dejar de fijar' : 'Fijar en el canal', icon: <Pin size={16} />, onSelect: () => sl.pin(m) }, { label: 'Marcar como no leído', icon: <MailOpen size={16} />, onSelect: () => sl.markUnread(m) }]),
    { label: 'Copiar el texto', icon: <Copy size={16} />, onSelect: copy },
    ...(mine ? [{ label: 'Editar', icon: <Pencil size={16} />, onSelect: () => onEdit(m.id) }, { label: 'Eliminar', icon: <Trash2 size={16} />, onSelect: () => sl.remove(m.id) }] : []),
  ]
  const tool = 'grid size-8 place-items-center rounded-md text-soft hover:bg-muted hover:text-primary'
  return (
    <li data-mensaje={m.id} className={cn('group/msg relative rounded-lg px-3 py-2.5 transition-colors', highlight ? 'bg-primary-soft' : pinned && !inThread ? 'bg-warn-soft/50' : 'hover:bg-muted/50')}>
      {(pinned || saved) && !inThread && <p className="mb-1 flex gap-3 pl-[46px] text-xs text-muted-foreground">{pinned && <span className="flex items-center gap-1"><Pin size={11} aria-hidden />Fijado</span>}{saved && <span className="flex items-center gap-1 text-primary"><BookmarkCheck size={11} aria-hidden />Guardado</span>}</p>}
      <div className="flex gap-3">
        <button type="button" aria-label={`Perfil de ${who.name}`} onClick={() => onPerson(who.id)} className="mt-0.5 h-fit shrink-0 rounded-full"><Avatar person={who} size={inThread ? 28 : 34} /></button>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2 pr-8 lg:pr-0">
            <button type="button" onClick={() => onPerson(who.id)} className="text-sm font-semibold hover:underline">{who.name}</button>
            {status && <span title={status.text} className="text-sm">{status.emoji}</span>}
            {who.isAgent && <Badge tone="primary" className="self-center py-0">Agente</Badge>}
            <time dateTime={m.at} className="tnum text-xs text-muted-foreground">{inThread ? fmtWhen(m.at) : fmtTime(m.at)}</time>
            {m.edited && <span className="text-xs text-muted-foreground">(editado)</span>}
            {m.viaAsistente && <Bot size={12} className="self-center text-muted-foreground" aria-label={`Enviado vía ${IA.el} a nombre de ${who.name}`} />}
          </p>
          {editing ? (
            <div className="mt-1">
              <Textarea autoFocus aria-label="Editar el mensaje" rows={2} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') onEdit(null); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit() } }} className="field-sizing-content max-lg:text-base" />
              <div className="mt-1.5 flex gap-2"><Button size="sm" onClick={saveEdit} disabled={!text.trim()}>Guardar</Button><Button size="sm" variant="ghost" onClick={() => onEdit(null)}>Cancelar</Button></div>
            </div>
          ) : <Texto text={m.text} className="max-w-[80ch] text-sm leading-relaxed" />}
          <Archivos m={m} />
          <Enlaces m={m} />
          {reactions.length > 0 && (
            <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {reactions.map((r) => <button key={r.e} type="button" aria-pressed={r.on} onClick={() => sl.react(m, r.e)} className={cn('tnum inline-flex h-7 items-center gap-1.5 rounded-full border px-2 text-xs', r.on ? 'border-primary bg-primary-soft font-semibold text-primary' : 'bg-card text-soft hover:border-input')}><span className="text-sm">{r.e}</span>{r.n}</button>)}
              <Globo label="Añadir reacción" className="size-7 rounded-full border bg-card" icon={<Smile size={14} />}>{(close) => <Emojis onPick={(e) => { sl.react(m, e); close() }} />}</Globo>
            </p>
          )}
          {!editing && (!linked || waiting) && !who.isAgent && (
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {!linked && <button type="button" onClick={make} className={accion}><SquareCheck size={14} aria-hidden />Crear tarea o acción</button>}
              {waiting && !draft && !inThread && <button type="button" onClick={() => setDraft(true)} className={accion}><Sparkles size={14} aria-hidden />Pedir borrador {IA.al}</button>}
            </p>
          )}
          {draft && <Borrador m={m} onDiscard={() => setDraft(false)} onSend={(t) => { actions.sendMessage(channel.id, t, { threadOf: m.threadOf ?? m.id }); setDraft(false); onThread?.() }} />}
          {onThread && m.replies.length > 0 && (
            <button type="button" onClick={onThread} className="mt-1.5 flex items-center gap-2 rounded-lg py-0.5 text-[13px] font-medium text-primary hover:underline">
              <AvatarStack ids={[...new Set(m.replies.map((r) => r.authorId))]} size={22} />{plural(m.replies.length, 'respuesta')}<span className="font-normal text-muted-foreground">Última {fmtAgo(m.replies.at(-1)!.at)}</span>
            </button>
          )}
        </div>
      </div>
      {/* Escritorio: botones al pasar el ratón o con el teclado. Móvil: menú siempre visible. */}
      {!editing && (
        <>
          <div className="absolute -top-3 right-3 z-10 hidden rounded-lg border bg-card p-0.5 opacity-0 shadow-card transition-opacity group-hover/msg:opacity-100 focus-within:opacity-100 has-[[aria-expanded=true]]:opacity-100 lg:flex">
            {!inThread && QUICK.map((e) => <button key={e} type="button" title={`Reaccionar con ${e}`} aria-label={`Reaccionar con ${e}`} onClick={() => sl.react(m, e)} className={tool}>{e}</button>)}
            <Globo label="Reaccionar" icon={<Smile size={16} />}>{(close) => <Emojis onPick={(e) => { sl.react(m, e); close() }} />}</Globo>
            {onThread && <button type="button" title="Responder en hilo" aria-label="Responder en hilo" onClick={onThread} className={tool}><MessageSquareReply size={16} /></button>}
            <button type="button" title="Guardar para más tarde" aria-label="Guardar para más tarde" aria-pressed={saved} onClick={() => sl.save(m.id)} className={cn(tool, saved && 'text-primary')}><Bookmark size={16} /></button>
            <ActionMenu label="Más acciones" items={more} trigger={<button type="button" className={tool}><Ellipsis size={16} /></button>} />
          </div>
          <div className="absolute top-1 right-1 lg:hidden"><ActionMenu label="Acciones del mensaje" items={[...QUICK.map((e) => ({ label: `Reaccionar con ${e}`, icon: <span>{e}</span>, onSelect: () => sl.react(m, e) })).slice(0, 1), ...more]} trigger={<Button variant="ghost" size="icon-sm" className="text-muted-foreground"><Ellipsis size={17} /></Button>} /></div>
        </>
      )}
      {win === 'vincular' && <VincularDialog message={m} onClose={() => setWin(null)} />}
      {win === 'reenviar' && <ReenviarDialog m={m} onClose={() => setWin(null)} />}
      {win === 'recordar' && <RecordarDialog m={m} onClose={() => setWin(null)} />}
    </li>
  )
}
