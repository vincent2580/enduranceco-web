import { Bot, ContactRound, GitPullRequest, ListChecks, PackageCheck, Scale } from 'lucide-react'
import { OrgLink, ProjectLink } from '@/components/shared'
import type { ActivityEvent, ActivityKind } from '@/data/types'
import { ACTIVITY_LABEL } from '@/lib/constants'
import { capital, daysFromToday, fmtDay, fmtLong, fmtTime } from '@/lib/format'
import { personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'

const ICON: Record<ActivityKind, typeof Bot> = { jira: ListChecks, pr: GitPullRequest, entrega: PackageCheck, asistente: Bot, cliente: ContactRound, decision: Scale }
const dayLabel = (iso: string) => capital(daysFromToday(iso) >= -1 ? fmtDay(iso) : fmtLong(iso))

/** Actividad agrupada por día, de lo más nuevo a lo más antiguo. */
export function Actividad({ events }: { events: ActivityEvent[] }) {
  const { ds } = useHub()
  const days: { label: string; rows: ActivityEvent[] }[] = []
  for (const e of events) {
    const label = dayLabel(e.at)
    const cur = days.at(-1)
    if (cur?.label === label) cur.rows.push(e)
    else days.push({ label, rows: [e] })
  }
  return (
    <div className="space-y-3">
      {days.map((d) => (
        <section key={d.label}>
          <h3 className="mb-0.5 text-[13px] font-medium text-muted-foreground">{d.label}</h3>
          <ol>
            {d.rows.map((e) => {
              const Icon = ICON[e.kind]
              return (
                <li key={e.id} className="flex gap-3 py-2">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-soft">
                    <Icon size={14} aria-hidden />
                    <span className="sr-only">{ACTIVITY_LABEL[e.kind]}</span>
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p><span className="font-medium">{personOf(ds, e.actorId)?.name}:</span> {e.text}</p>
                    <p className="flex flex-wrap gap-x-2 text-[13px] text-muted-foreground">
                      <span className="tnum">{fmtTime(e.at)}</span>
                      {e.projectId ? <ProjectLink id={e.projectId} /> : <OrgLink id={e.orgId} />}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
