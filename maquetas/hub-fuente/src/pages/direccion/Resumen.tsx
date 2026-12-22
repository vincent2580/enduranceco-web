import { IA } from '@/nombre-asistente'
import { Avatar } from '@/components/shared'
import type { Person } from '@/data/types'
import { morningBrief } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { shortName } from './util'

/** El mensaje que el asistente enviaría a Slack cada mañana. Las frases se calculan con los datos de la demo. */
export function Resumen({ lead }: { lead: Person }) {
  const { ds, isDirector } = useHub()
  const asistente = ds.people.find((p) => p.isAgent)!
  return (
    <section aria-labelledby="resumen" className="on-dark rounded-xl bg-sidebar p-5 text-sidebar-foreground">
      <h2 id="resumen" className="text-base">Resumen de la mañana</h2>
      <p className="mt-0.5 text-[13px] text-sidebar-muted">Lo que {IA.el} enviaría a Slack cada día a las 08:00</p>
      <div className="mt-4 flex gap-3">
        <Avatar person={asistente} size={32} className="ring-1 ring-white/25" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="flex items-baseline gap-2"><span className="font-semibold">{IA.nombre}</span><span className="tnum text-xs text-sidebar-muted">08:00</span></p>
          <p className="mt-0.5">Buenos días, {shortName(lead)}.</p>
          <ul className="mt-2 space-y-1.5">
            {morningBrief(ds, lead.id, isDirector).map((line) => (
              <li key={line} className="flex gap-2.5"><span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" />{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
