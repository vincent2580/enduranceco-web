import { IA } from '@/nombre-asistente'
import { Bot, ChevronDown, Ellipsis, FolderKanban, ListPlus, ListTodo, MessageSquareReply, Sparkles } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Avatar, AvatarStack, MessageText } from '@/components/shared'
import { ActionMenu, Badge, Button, Textarea } from '@/components/ui'
import type { Channel, Message } from '@/data/types'
import { TASK_STATUS } from '@/lib/constants'
import { fmtTime, fmtWhen, plural } from '@/lib/format'
import { personOf, projectOf, taskOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Composer } from './Composer'
import { TareaDialog, VincularDialog } from './Dialogos'
import { draftFor, encodeMentions } from './util'

interface Action {
  label: string
  icon: ReactNode
  onSelect: () => void
}

const chip = 'inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border bg-card px-1.5 py-0.5 text-xs font-medium text-primary hover:underline'

/** Tarea y proyecto enlazados con el mensaje. */
function Enlaces({ m }: { m: Message }) {
  const { ds } = useHub()
  const task = taskOf(ds, m.linkedTaskId)
  const project = projectOf(ds, m.linkedProjectId)
  if (!task && !project) return null
  return (
    <p className="mt-1.5 flex flex-wrap gap-1.5">
      {task && (
        <Link to={`/proyectos/${task.projectId}`} className={chip} title={task.title}>
          <ListTodo size={12} className="shrink-0" aria-hidden />{task.id}<span className="font-normal text-muted-foreground">{TASK_STATUS[task.status].label}</span>
        </Link>
      )}
      {project && (
        <Link to={`/proyectos/${project.id}`} className={chip}>
          <FolderKanban size={12} className="shrink-0" aria-hidden /><span className="truncate">{project.name}</span>
        </Link>
      )}
    </p>
  )
}

/** Autor, hora, texto, enlaces y acciones. Lo usan el mensaje y sus respuestas. */
function Cuerpo({ m, actions, size, long }: { m: Message; actions: Action[]; size: number; long?: boolean }) {
  const { ds } = useHub()
  const who = personOf(ds, m.authorId)!
  return (
    <div className="group/msg relative flex gap-3">
      <Avatar person={who} size={size} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 pr-8 lg:pr-0">
          <span className="text-sm font-semibold">{who.name}</span>
          {who.isAgent && <Badge tone="primary" className="self-center py-0">Agente</Badge>}
          <time dateTime={m.at} className="tnum text-xs text-muted-foreground">{long ? fmtWhen(m.at) : fmtTime(m.at)}</time>
          {m.viaAsistente && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Bot size={12} className="shrink-0" aria-hidden />enviado vía {IA.el} a nombre de {who.name}</span>
          )}
        </p>
        <p className="max-w-[72ch] text-sm leading-relaxed break-words"><MessageText text={m.text} /></p>
        <Enlaces m={m} />
      </div>
      {/* Escritorio: botones al pasar el ratón o con el teclado. Móvil: menú siempre visible. */}
      <div className="pointer-events-none absolute -top-1 right-0 hidden gap-0.5 rounded-lg border bg-card p-0.5 opacity-0 shadow-card transition-opacity group-hover/msg:pointer-events-auto group-hover/msg:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 lg:flex">
        {actions.map((a) => (
          <button key={a.label} type="button" title={a.label} aria-label={a.label} onClick={a.onSelect} className="grid size-7 place-items-center rounded-md text-soft hover:bg-muted hover:text-primary">{a.icon}</button>
        ))}
      </div>
      <div className="absolute -top-1.5 -right-1.5 lg:hidden">
        <ActionMenu label="Acciones del mensaje" items={actions} trigger={<Button variant="ghost" size="icon-sm" className="text-muted-foreground"><Ellipsis size={17} /></Button>} />
      </div>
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
  const base = ['este mensaje', m.replies.length ? 'su hilo' : '', m.linkedTaskId ? `la tarea ${m.linkedTaskId}` : ''].filter(Boolean)
  return (
    <div className="animate-rise mt-2.5 rounded-xl border border-primary/35 bg-primary-soft p-3" role="group" aria-label={`Borrador ${IA.del}`}>
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-primary" aria-live="polite"><Sparkles size={14} aria-hidden />{text === null ? `${IA.El} prepara una respuesta…` : `Respuesta que propone ${IA.el}`}</p>
      {text !== null && (
        <>
          <Textarea autoFocus aria-label="Texto de la respuesta" rows={2} value={text} onChange={(e) => setText(e.target.value)} className="field-sizing-content mt-2 max-lg:text-base" />
          <p className="mt-1 text-xs text-soft">Ha leído {base.length > 1 ? `${base.slice(0, -1).join(', ')} y ${base.at(-1)}` : base[0]}. No se envía hasta que lo apruebes.</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button size="sm" disabled={!text.trim()} onClick={() => onSend(encodeMentions(ds, text))}>Aprobar y enviar</Button>
            <Button size="sm" variant="ghost" onClick={onDiscard}>Descartar</Button>
          </div>
        </>
      )}
    </div>
  )
}

/** Un mensaje del canal con su hilo y sus acciones. */
export function Mensaje({ m, channel, highlight }: { m: Message; channel: Channel; highlight?: boolean }) {
  const { me, actions } = useHub()
  const [thread, setThread] = useState(!!highlight && m.replies.length > 0)
  const [writing, setWriting] = useState(false)
  const [draft, setDraft] = useState(false)
  const [dialog, setDialog] = useState<{ kind: 'tarea' | 'vincular'; message: Message } | null>(null)

  const reply = (text: string) => {
    actions.sendMessage(channel.id, text, { threadOf: m.id })
    setThread(true)
  }
  const common = (x: Message): Action[] => [
    ...(x.linkedTaskId ? [] : [{ label: 'Convertir en tarea', icon: <ListPlus size={16} />, onSelect: () => setDialog({ kind: 'tarea', message: x }) }]),
    { label: 'Vincular a proyecto', icon: <FolderKanban size={16} />, onSelect: () => setDialog({ kind: 'vincular', message: x }) },
  ]
  const list: Action[] = [
    { label: 'Responder en hilo', icon: <MessageSquareReply size={16} />, onSelect: () => { setThread(true); setWriting(true) } },
    ...common(m),
    ...(m.authorId === me.id ? [] : [{ label: `Pedir borrador ${IA.al}`, icon: <Sparkles size={16} />, onSelect: () => setDraft(true) }]),
  ]
  // Si me nombran y aún no he contestado, las acciones se ven sin tener que buscarlas.
  const waiting = m.mentions.includes(me.id) && !m.replies.some((r) => r.authorId === me.id)

  return (
    <li data-mensaje={m.id} className={cn('rounded-lg px-3 py-2.5 transition-colors', highlight ? 'bg-primary-soft' : 'hover:bg-muted/60')}>
      <Cuerpo m={m} actions={list} size={34} />
      <div className="pl-[46px]">
        {!!m.reactions?.length && (
          <p className="mt-1.5 flex flex-wrap gap-1.5">
            {m.reactions.map((r) => <span key={r.label} className="tnum rounded-full border bg-card px-2 py-0.5 text-xs text-soft">{r.label} <span className="font-semibold">{r.count}</span></span>)}
          </p>
        )}
        {waiting && !draft && (
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="soft" className={highlight ? 'bg-card' : undefined} onClick={() => setDraft(true)}><Sparkles size={14} aria-hidden />Pedir borrador {IA.al}</Button>
            {!m.linkedTaskId && <Button size="sm" variant="outline" onClick={() => setDialog({ kind: 'tarea', message: m })}><ListPlus size={14} aria-hidden />Convertir en tarea</Button>}
          </div>
        )}
        {draft && <Borrador m={m} onDiscard={() => setDraft(false)} onSend={(t) => { reply(t); setDraft(false) }} />}
        {m.replies.length > 0 && (
          <button type="button" aria-expanded={thread} onClick={() => setThread(!thread)} className="mt-2 flex items-center gap-2 rounded-lg py-0.5 text-[13px] font-medium text-primary hover:underline">
            <AvatarStack ids={[...new Set(m.replies.map((r) => r.authorId))]} size={22} />
            {plural(m.replies.length, 'respuesta')}
            <ChevronDown size={14} className={cn('transition-transform', thread && 'rotate-180')} aria-hidden />
          </button>
        )}
        {thread && (
          <div className="mt-2 space-y-3 border-t pt-3">
            {m.replies.map((r) => <Cuerpo key={r.id} m={r} actions={common(r)} size={26} long />)}
            {writing ? (
              <Composer channel={channel} label="Responder en el hilo" autoFocus compact onSend={reply} />
            ) : (
              <Button size="sm" variant="outline" onClick={() => setWriting(true)}><MessageSquareReply size={14} aria-hidden />Responder</Button>
            )}
          </div>
        )}
      </div>
      {dialog?.kind === 'tarea' && <TareaDialog message={dialog.message} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'vincular' && <VincularDialog message={dialog.message} onClose={() => setDialog(null)} />}
    </li>
  )
}
