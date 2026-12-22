import { ArrowLeft, Hash, Lock } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AvatarStack, EmptyState, ProjectLink } from '@/components/shared'
import { ToastSlot } from '@/components/toast'
import { Badge } from '@/components/ui'
import { toDay } from '@/data/build'
import type { Channel } from '@/data/types'
import { channelMessages, channelOf, unreadCount } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Composer } from './Composer'
import { Mensaje } from './Mensaje'
import { dayTitle, isUnread } from './util'

/** Un canal de Slack: mensajes, hilos, acciones por mensaje y caja para escribir. */
export interface ChannelViewProps {
  channelId: string
  /** 'completo' en la pantalla Slack; 'incrustado' en la pestaña Slack de un proyecto (sin cabecera de canal, alto limitado). */
  variant?: 'completo' | 'incrustado'
  /** Mensaje que se resalta y al que se desplaza al abrir (desde una mención). */
  highlightId?: string
  className?: string
}

export function ChannelView({ channelId, highlightId, ...rest }: ChannelViewProps) {
  const { ds } = useHub()
  const channel = channelOf(ds, channelId)
  if (!channel) return <EmptyState title="Este canal no existe" text="Puede ser privado o de otra empresa. Elige un canal de la lista." />
  // Otro canal u otro mensaje buscado: se abre de cero.
  return <Canal key={`${channelId} ${highlightId ?? ''}`} channel={channel} highlightId={highlightId} {...rest} />
}

function Canal({ channel, variant = 'completo', highlightId, className }: Omit<ChannelViewProps, 'channelId'> & { channel: Channel }) {
  const { ds, me, readAt, actions } = useHub()
  const messages = channelMessages(ds, channel.id)
  const unread = unreadCount(ds, channel.id, me.id, readAt)
  const list = useRef<HTMLDivElement>(null)
  // Se guarda al abrir: la línea "Nuevos" sigue ahí aunque el canal ya cuente como leído.
  const [firstNew] = useState(() => messages.find((m) => isUnread(m, me.id, readAt[channel.id]))?.id)
  const target = highlightId && messages.find((m) => m.id === highlightId || m.replies.some((r) => r.id === highlightId))?.id

  useEffect(() => {
    if (unread) actions.markRead(channel.id)
  }, [unread, channel.id, actions])
  // Al abrir: al mensaje buscado o al último. Solo se mueve la lista, no la página.
  useEffect(() => {
    const el = list.current!
    const row = target ? el.querySelector<HTMLElement>(`[data-mensaje="${target}"]`) : null
    el.scrollTop = row ? row.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 72 : el.scrollHeight
  }, [target])
  // Al enviar: al último.
  const count = useRef(messages.length)
  useEffect(() => {
    if (messages.length > count.current) list.current!.scrollTop = list.current!.scrollHeight
    count.current = messages.length
  }, [messages.length])
  // Si la lista cambia de alto (sale un aviso, crece la caja), el último mensaje sigue a la vista.
  const atEnd = useRef(true)
  useEffect(() => {
    const el = list.current!
    const watch = new ResizeObserver(() => {
      if (atEnd.current) el.scrollTop = el.scrollHeight
    })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const member = channel.memberIds.includes(me.id)
  const Icon = channel.private ? Lock : Hash

  const full = variant === 'completo'
  return (
    <section aria-label={`Canal ${channel.name}`} className={cn('flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-card', !full && 'h-[min(38rem,72dvh)]', className)}>
      {full && (
        <header className="flex items-center gap-3 border-b px-4 py-3">
          <Link to="/slack" aria-label="Volver a los canales" className="-ml-2 grid size-9 place-items-center rounded-lg text-soft hover:bg-muted lg:hidden"><ArrowLeft size={19} /></Link>
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-1 text-base"><Icon size={16} className="shrink-0 text-muted-foreground" aria-hidden /><span className="truncate">{channel.name}</span>{channel.private && <Badge className="ml-1.5 font-sans">Privado</Badge>}</h2>
            <p className="truncate text-[13px] text-muted-foreground">{channel.topic}{channel.projectId && <> · <ProjectLink id={channel.projectId} /></>}</p>
          </div>
          <span className="max-sm:hidden"><AvatarStack ids={channel.memberIds} size={26} /></span>
        </header>
      )}
      <div ref={list} onScroll={(e) => { const el = e.currentTarget; atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48 }} tabIndex={0} role="region" aria-label="Mensajes" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 py-3 -outline-offset-2 sm:px-2">
        <ul className="space-y-0.5">
          {messages.map((m, i) => (
            <Fragment key={m.id}>
              {(i === 0 || toDay(new Date(messages[i - 1].at)) !== toDay(new Date(m.at))) && (
                <li className="flex items-center gap-3 px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground first:pt-0">
                  <span className="h-px flex-1 bg-border" />{dayTitle(m.at)}<span className="h-px flex-1 bg-border" />
                </li>
              )}
              {m.id === firstNew && (
                <li className="flex items-center gap-3 px-3 py-1 text-xs font-semibold text-primary"><span className="h-px flex-1 bg-primary/40" />Nuevos</li>
              )}
              <Mensaje m={m} channel={channel} highlight={m.id === target} />
            </Fragment>
          ))}
        </ul>
      </div>
      <ToastSlot className="px-3 pb-2" />
      <div className="border-t p-3">
        {!member && <p className="mb-2 text-[13px] text-muted-foreground">Canal público. Al escribir, te unes a él.</p>}
        <Composer channel={channel} label={`Escribir en #${channel.name}`} onSend={(t) => actions.sendMessage(channel.id, t)} />
      </div>
    </section>
  )
}
