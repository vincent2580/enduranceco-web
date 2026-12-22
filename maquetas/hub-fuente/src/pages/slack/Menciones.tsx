import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar, EmptyState, MessageText } from '@/components/shared'
import { Badge, Card } from '@/components/ui'
import { fmtWhen } from '@/lib/format'
import { channelOf, mentionsOf, personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

/** Filtro de menciones: los mensajes que me nombran, de todos los canales. */
export function Menciones({ className }: { className?: string }) {
  const { ds, me } = useHub()
  const rows = mentionsOf(ds, me.id)
  const answered = (id: string) => ds.messages.find((m) => m.id === id)?.replies.some((r) => r.authorId === me.id)
  return (
    <Card className={cn('flex min-w-0 flex-col overflow-hidden', className)}>
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Link to="/slack" aria-label="Volver a los canales" className="-ml-2 grid size-9 place-items-center rounded-lg text-soft hover:bg-muted lg:hidden"><ArrowLeft size={19} /></Link>
        <div>
          <h2 className="text-base">Te nombran</h2>
          <p className="text-[13px] text-muted-foreground">De todos los canales, lo más nuevo primero</p>
        </div>
      </header>
      {rows.length === 0 ? (
        <div className="p-5"><EmptyState title="Sin menciones" text="Aquí aparecen los mensajes que te nombran." /></div>
      ) : (
        <ul className="min-h-0 flex-1 divide-y overflow-y-auto">
          {rows.map((m) => {
            const who = personOf(ds, m.authorId)!
            const parent = m.threadOf ?? m.id
            return (
              <li key={m.id}>
                <Link to={`/slack?canal=${m.channelId}&mensaje=${parent}`} className="group flex gap-3 px-4 py-3.5 -outline-offset-2 hover:bg-muted/60">
                  <Avatar person={who} size={34} className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
                      <span className="text-sm font-semibold text-foreground">{who.name}</span>
                      en #{channelOf(ds, m.channelId)?.name}, {fmtWhen(m.at)}
                      {answered(parent) && <Badge tone="ok">Contestado</Badge>}
                    </p>
                    <p className="max-w-[72ch] text-sm leading-relaxed"><MessageText text={m.text} /></p>
                  </div>
                  <ArrowRight size={16} className="shrink-0 self-center text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
