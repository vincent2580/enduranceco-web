import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar, EmptyState, MessageText } from '@/components/shared'
import { Card, CardHeader } from '@/components/ui'
import { fmtWhen } from '@/lib/format'
import { channelOf, mentionsOf, personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'

/** Mensajes de Slack que me nombran. Se abren en el canal, en ese mensaje. */
export function Menciones() {
  const { ds, me } = useHub()
  const rows = mentionsOf(ds, me.id).slice(0, 3)
  return (
    <Card>
      <CardHeader title="Te nombran en Slack" action={<Link to="/slack" className="flex items-center gap-1 pt-0.5 text-[13px] font-medium text-primary hover:underline">Abrir Slack<ArrowRight size={14} aria-hidden /></Link>} />
      {rows.length === 0 ? (
        <div className="px-5 pb-5"><EmptyState title="Sin menciones" /></div>
      ) : (
        <ul className="px-2 pb-3">
          {rows.map((m) => {
            const who = personOf(ds, m.authorId)!
            return (
              <li key={m.id}>
                <Link to={`/slack?canal=${m.channelId}&mensaje=${m.threadOf ?? m.id}`} className="flex gap-3 rounded-lg px-3 py-2.5 hover:bg-muted">
                  <Avatar person={who} size={28} className="mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[13px] text-muted-foreground"><span className="font-medium text-foreground">{who.name}</span> en #{channelOf(ds, m.channelId)?.name}</p>
                    <p className="line-clamp-3 text-sm"><MessageText text={m.text} /></p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{fmtWhen(m.at)}</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
