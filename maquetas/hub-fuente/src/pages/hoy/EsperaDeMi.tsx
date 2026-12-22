import { Avatar, EmptyState, OrgLink, ProjectLink } from '@/components/shared'
import { Button, Card, CardHeader } from '@/components/ui'
import type { Ask } from '@/data/types'
import { fmtSince } from '@/lib/format'
import { personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'

const VERB: Record<Ask['kind'], { ask: string; button: string }> = {
  aprobar: { ask: 'pide que apruebes', button: 'Aprobar' },
  responder: { ask: 'pregunta', button: 'Marcar respondido' },
  revisar: { ask: 'pide que revises', button: 'Marcar revisado' },
}

/** Lo que otras personas necesitan de mí. */
export function EsperaDeMi({ asks }: { asks: Ask[] }) {
  const { ds, actions } = useHub()
  return (
    <Card>
      <CardHeader title="Espera de mí" text={asks.length ? 'Lo más antiguo, primero' : undefined} />
      {asks.length === 0 ? (
        <div className="px-5 pb-5"><EmptyState title="Nadie espera nada de ti" text="Cuando alguien te pida algo en Slack, en Jira o en una reunión, aparece aquí." /></div>
      ) : (
        <ul className="divide-y border-t">
          {asks.map((a) => {
            const from = personOf(ds, a.fromId)!
            return (
              <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2.5 px-5 py-3.5">
                <Avatar person={from} size={32} />
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-[13px] text-muted-foreground">{from.name} {VERB[a.kind].ask}, {fmtSince(a.since)}</p>
                  <p className="font-medium">{a.text}</p>
                  <p className="text-[13px] text-muted-foreground">{a.projectId ? <ProjectLink id={a.projectId} /> : <OrgLink id={a.orgId} />}</p>
                </div>
                <Button size="sm" variant="outline" className="max-sm:ml-11" onClick={() => actions.resolveAsk(a.id)}>{VERB[a.kind].button}</Button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
