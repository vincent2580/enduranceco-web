import { AtSign, Hash, Lock } from 'lucide-react'
import { Link } from 'react-router'
import type { Channel } from '@/data/types'
import { fmtAgo } from '@/lib/format'
import { channelMessages, mentionsOf, myChannels, personOf, unreadCount } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { plainText, unreadMention } from './util'

const row = (active: boolean) => cn('flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm max-lg:min-h-14', active ? 'bg-primary-soft font-medium text-primary' : 'text-soft hover:bg-muted')

function Item({ channel: c, active, mine }: { channel: Channel; active: boolean; mine: boolean }) {
  const { ds, me, readAt } = useHub()
  // Igual que el número del menú: solo cuentan los canales de la persona.
  const unread = mine ? unreadCount(ds, c.id, me.id, readAt) : 0
  const last = channelMessages(ds, c.id).at(-1)
  const Icon = c.private ? Lock : Hash
  return (
    <li>
      <Link to={`/slack?canal=${c.id}`} aria-current={active ? 'page' : undefined} className={row(active)}>
        <Icon size={15} className="shrink-0 opacity-70" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className={cn('block truncate', unread > 0 && 'font-semibold text-foreground')}>{c.name}{c.private && <span className="sr-only"> (privado)</span>}</span>
          {last && <span className="block truncate text-[13px] font-normal text-muted-foreground lg:hidden">{personOf(ds, last.authorId)?.name}: {plainText(ds, last.text)}</span>}
        </span>
        {last && <span className="text-xs whitespace-nowrap text-muted-foreground lg:hidden">{fmtAgo(last.at)}</span>}
        {unread > 0 && (
          <span className={cn('tnum min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-semibold', unreadMention(ds, c.id, me.id, readAt) ? 'bg-primary text-primary-foreground' : 'bg-muted text-soft')}>
            {unread}
            <span className="sr-only"> sin leer</span>
          </span>
        )}
      </Link>
    </li>
  )
}

/** Canales de la persona con sus mensajes sin leer. En el móvil enseña también el último mensaje. */
export function ListaCanales({ current, className }: { current: string | null; className?: string }) {
  const { ds, me } = useHub()
  const mine = myChannels(ds, me.id)
  const groups = [
    { title: 'Tus canales', rows: mine },
    { title: 'Otros canales públicos', rows: ds.channels.filter((c) => !mine.includes(c)) },
  ]
  return (
    <nav aria-label="Canales de Slack" className={cn('overflow-y-auto rounded-xl border bg-card p-2 shadow-card', className)}>
      <Link to="/slack?filtro=menciones" aria-current={current === 'menciones' ? 'page' : undefined} className={row(current === 'menciones')}>
        <AtSign size={15} className="shrink-0 opacity-70" aria-hidden />
        <span className="flex-1">Te nombran</span>
        <span className="tnum min-w-5 text-center text-xs text-muted-foreground">{mentionsOf(ds, me.id).length}</span>
      </Link>
      {groups.filter((g) => g.rows.length > 0).map((g) => (
        <section key={g.title}>
          <h2 className="px-2.5 pt-4 pb-1 font-sans text-xs font-medium tracking-normal text-muted-foreground">{g.title}</h2>
          <ul className="space-y-0.5">{g.rows.map((c) => <Item key={c.id} channel={c} active={current === c.id} mine={mine.includes(c)} />)}</ul>
        </section>
      ))}
    </nav>
  )
}
