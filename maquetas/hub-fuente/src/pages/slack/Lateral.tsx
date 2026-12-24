import { AlarmClock, AtSign, BellOff, Bookmark, ChevronDown, FileText, Hash, Headphones, Lock, MessagesSquare, Mic, MicOff, PhoneOff, Plus, ScreenShare, Search, SquarePen, Video, VideoOff, Zap } from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar } from '@/components/shared'
import type { Conv } from '@/data/slack-extra'
import { fmtAgo } from '@/lib/format'
import { channelMessages, channelOf, personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { unreadOf, useSlack } from '@/state/slack'
import { convLabel, plainText, unreadMention } from './util'
import { CanalesDialog, DirectoDialog, EstadoDialog } from './Ventanas'

const row = (on: boolean, strong = false) => cn('flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm max-lg:min-h-12', on ? 'bg-primary font-semibold text-primary-foreground' : strong ? 'font-semibold text-sidebar-foreground hover:bg-white/8' : 'font-medium text-sidebar-muted hover:bg-white/8 hover:text-sidebar-foreground')

/** Panel izquierdo de Slack, en oscuro: buscar, vistas, canales y mensajes directos. */
export function Lateral({ current, q }: { current: string | null; q: string }) {
  const hub = useHub()
  const { ds, me } = hub
  const sl = useSlack()
  const go = useNavigate()
  const [find, setFind] = useState(q)
  const [closed, setClosed] = useState<string[]>([])
  const [win, setWin] = useState<'canales' | 'directo' | 'estado' | null>(null)
  useEffect(() => setFind(q), [q])
  const mine = (ds.channels as Conv[]).filter((c) => c.memberIds.includes(me.id))
  const last = (c: Conv) => channelMessages(ds, c.id).at(-1)?.at ?? ''
  const star = (c: Conv) => sl.my.starred.includes(c.id)
  const dms = mine.filter((c) => c.dm && !star(c) && (last(c) || c.local || c.id === current)).sort((a, b) => last(b).localeCompare(last(a)))
  const groups: { id: string; title: string; rows: Conv[]; add?: [string, () => void] }[] = [
    { id: 'star', title: 'Destacados', rows: mine.filter(star) },
    { id: 'canales', title: 'Canales', rows: mine.filter((c) => !c.dm && !star(c)), add: ['Ver o crear canales', () => setWin('canales')] },
    { id: 'dm', title: 'Mensajes directos', rows: dms, add: ['Mensaje nuevo', () => setWin('directo')] },
  ]
  const pending = sl.my.scheduled.length + sl.my.reminders.length + Object.keys(sl.my.drafts).length
  const views: [string, string, ReactNode, number?][] = [
    ['hilos', 'Hilos', <MessagesSquare size={16} />], ['actividad', 'Actividad', <AtSign size={16} />], ['guardados', 'Más tarde', <Bookmark size={16} />, sl.my.saved.filter((x) => !x.done).length],
    ['pendientes', 'Borradores y envíos', <AlarmClock size={16} />, pending], ['archivos', 'Archivos', <FileText size={16} />], ['automatizaciones', 'Automatizaciones', <Zap size={16} />],
  ]
  const item = (c: Conv) => {
    const muted = sl.my.muted.includes(c.id), n = muted ? 0 : unreadOf(hub, sl, c.id), on = current === c.id
    const other = c.dm ? personOf(ds, c.memberIds.find((x) => x !== me.id)) : undefined
    const lastMsg = channelMessages(ds, c.id).at(-1)
    return (
      <li key={c.id} className="min-w-0">
        <Link to={`/slack?canal=${c.id}`} aria-current={on ? 'page' : undefined} className={cn(row(on, n > 0), muted && !on && 'opacity-55')}>
          {other && c.memberIds.length === 2 ? <span className="relative shrink-0"><Avatar person={other} size={22} /><span className={cn('absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-sidebar', other.availability === 'disponible' ? 'bg-[#4ade80]' : 'bg-sidebar-muted')} /></span> : c.dm ? <span className="tnum grid size-[22px] shrink-0 place-items-center rounded-md bg-white/15 text-xs">{c.memberIds.length}</span> : c.private ? <Lock size={14} className="shrink-0" aria-hidden /> : <Hash size={15} className="shrink-0" aria-hidden />}
          <span className="min-w-0 flex-1"><span className="block truncate">{c.name}{other && sl.mine[other.id]?.status && ` ${sl.mine[other.id].status!.emoji}`}</span>{lastMsg && <span className="block truncate text-[13px] font-normal text-sidebar-muted lg:hidden">{plainText(ds, lastMsg.text)}</span>}</span>
          {sl.my.drafts[c.id] && !on && <SquarePen size={13} className="shrink-0" aria-label="Hay un borrador" />}
          {muted && <BellOff size={13} className="shrink-0" aria-label="Silenciado" />}
          {lastMsg && <span className="text-xs font-normal whitespace-nowrap lg:hidden">{fmtAgo(lastMsg.at)}</span>}
          {n > 0 && <span className={cn('tnum min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-semibold', c.dm || unreadMention(ds, c.id, me.id, hub.readAt) ? 'bg-signal text-sidebar' : 'bg-white/18 text-sidebar-foreground')}>{n}<span className="sr-only"> sin leer</span></span>}
        </Link>
      </li>
    )
  }
  return (
    <nav aria-label="Canales de Slack" className="on-dark flex min-h-0 min-w-0 flex-col max-lg:overflow-hidden bg-sidebar text-sidebar-foreground max-lg:rounded-xl">
      <div className="flex items-center gap-1.5 p-2.5 pb-1.5">
        <form role="search" className="min-w-0 flex-1" onSubmit={(e: FormEvent) => { e.preventDefault(); if (find.trim()) go(`/slack?vista=buscar&q=${encodeURIComponent(find.trim())}`) }}>
          <label className="flex h-9 items-center gap-2 rounded-lg bg-white/10 px-2.5 text-sidebar-muted focus-within:ring-2 focus-within:ring-signal"><Search size={15} aria-hidden /><input type="search" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Buscar en Slack" placeholder="Buscar" className="w-full min-w-0 bg-transparent text-sm text-sidebar-foreground outline-none placeholder:text-sidebar-muted max-lg:text-base" /></label>
        </form>
        <button type="button" title="Mensaje nuevo" aria-label="Mensaje nuevo" onClick={() => setWin('directo')} className="grid size-9 shrink-0 place-items-center rounded-lg text-sidebar-muted hover:bg-white/10 hover:text-sidebar-foreground"><SquarePen size={17} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-3 [scrollbar-color:rgb(255_255_255/0.25)_transparent] [scrollbar-width:thin]">
        <ul>{views.map(([id, l, icon, n]) => <li key={id}><Link to={`/slack?vista=${id}`} aria-current={current === id ? 'page' : undefined} className={row(current === id)}>{icon}<span className="flex-1 truncate">{l}</span>{!!n && <span className="tnum text-xs">{n}</span>}</Link></li>)}</ul>
        {groups.filter((g) => g.rows.length || g.add).map((g) => (
          <section key={g.id} className="mt-3">
            <div className="flex items-center">
              <button type="button" aria-expanded={!closed.includes(g.id)} onClick={() => setClosed(closed.includes(g.id) ? closed.filter((x) => x !== g.id) : [...closed, g.id])} className="flex flex-1 items-center gap-1.5 rounded px-3 py-1 text-[13px] text-sidebar-muted hover:text-sidebar-foreground"><ChevronDown size={13} className={cn('transition-transform', closed.includes(g.id) && '-rotate-90')} aria-hidden />{g.title}</button>
              {g.add && <button type="button" title={g.add[0]} aria-label={g.add[0]} onClick={g.add[1]} className="grid size-8 place-items-center rounded-lg text-sidebar-muted hover:bg-white/10 hover:text-sidebar-foreground"><Plus size={15} /></button>}
            </div>
            {!closed.includes(g.id) && <ul className="grid grid-cols-1 gap-0.5">{g.rows.map(item)}</ul>}
          </section>
        ))}
      </div>
      <Reunion />
      <button type="button" onClick={() => setWin('estado')} className="flex items-center gap-2.5 border-t border-white/10 px-4 py-2.5 text-left text-sm hover:bg-white/8">
        <Avatar person={me} size={28} />
        <span className="min-w-0 flex-1"><span className="block truncate font-medium">{me.name}</span><span className="block truncate text-xs text-sidebar-muted">{sl.my.status ? `${sl.my.status.emoji} ${sl.my.status.text}` : 'Poner un estado'}</span></span>
        {sl.my.pause && <BellOff size={15} aria-label="Notificaciones en pausa" />}
      </button>
      {win === 'canales' && <CanalesDialog onClose={() => setWin(null)} />}
      {win === 'directo' && <DirectoDialog onClose={() => setWin(null)} />}
      {win === 'estado' && <EstadoDialog onClose={() => setWin(null)} />}
    </nav>
  )
}

/** Reunión rápida en marcha: simulada, sin micrófono ni cámara reales. */
export function Reunion({ className }: { className?: string }) {
  const { ds, me } = useHub()
  const sl = useSlack()
  const h = sl.huddle?.byId === me.id ? sl.huddle : null
  const [, tick] = useState(0)
  useEffect(() => { if (!h) return; const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t) }, [!!h])
  if (!h) return null
  const s = Math.max(0, Math.floor((Date.now() - new Date(h.since).getTime()) / 1000))
  const b = (on: boolean, l: string, icon: ReactNode, f: () => void, cls?: string) => <button type="button" title={l} aria-label={l} aria-pressed={on} onClick={f} className={cn('grid size-9 place-items-center rounded-full', on ? 'bg-white text-sidebar' : 'bg-white/12 hover:bg-white/20', cls)}>{icon}</button>
  return (
    <div role="group" aria-label="Reunión rápida" className={cn('on-dark m-2.5 mt-0 rounded-xl bg-sidebar-raised p-3 text-sidebar-foreground', className)}>
      <p className="flex items-center gap-2 text-sm font-medium"><Headphones size={15} className="text-signal" aria-hidden /><span className="min-w-0 flex-1 truncate">{convLabel(channelOf(ds, h.convId))}</span><span className="tnum text-xs font-normal text-sidebar-muted">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</span></p>
      <p className="mt-0.5 text-xs text-sidebar-muted">{h.screen ? 'Compartes pantalla. ' : ''}Reunión simulada</p>
      <div className="mt-2.5 flex gap-1.5">{b(h.mic, h.mic ? 'Silenciar el micrófono' : 'Activar el micrófono', h.mic ? <Mic size={16} /> : <MicOff size={16} />, () => sl.huddleSet({ mic: !h.mic }))}{b(h.cam, h.cam ? 'Apagar la cámara' : 'Encender la cámara', h.cam ? <Video size={16} /> : <VideoOff size={16} />, () => sl.huddleSet({ cam: !h.cam }))}{b(h.screen, 'Compartir pantalla', <ScreenShare size={16} />, () => sl.huddleSet({ screen: !h.screen }))}{b(false, 'Salir de la reunión', <PhoneOff size={16} />, () => sl.huddleEnd(), 'ml-auto bg-bad hover:bg-bad/85')}</div>
    </div>
  )
}
