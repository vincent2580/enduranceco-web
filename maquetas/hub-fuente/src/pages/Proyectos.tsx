import { CircleHelp, Flag } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Avatar, EmptyState, HealthBadge, PageHeader, PersonChip, ProjectStatusBadge } from '@/components/shared'
import { Button, Card, Picker, Progress } from '@/components/ui'
import type { Project, ProjectStatus } from '@/data/types'
import { PROJECT_STATUS } from '@/lib/constants'
import { fmtDay, plural } from '@/lib/format'
import { orgOf, projectDecisions, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { HEALTH_ORDER } from './proyecto/util'

const STATUSES = Object.keys(PROJECT_STATUS) as ProjectStatus[]

/** Todos los proyectos. Los filtros van en la dirección, así se conservan al volver de una ficha. */
export default function Proyectos() {
  const { ds } = useHub()
  const [params, setParams] = useSearchParams()
  const status = STATUSES.find((s) => s === params.get('estado')) ?? 'todos'
  const owners = team(ds).filter((p) => ds.projects.some((x) => x.ownerId === p.id))
  const owner = owners.find((p) => p.id === params.get('responsable'))?.id ?? 'todos'
  const set = (key: string, value: string) =>
    setParams((p) => {
      if (value === 'todos') p.delete(key)
      else p.set(key, value)
      return p
    }, { replace: true })

  const byOwner = ds.projects.filter((p) => owner === 'todos' || p.ownerId === owner)
  const rows = byOwner.filter((p) => status === 'todos' || p.status === status).sort((a, b) => HEALTH_ORDER[a.health] - HEALTH_ORDER[b.health])
  const risk = ds.projects.filter((p) => p.health === 'rojo').length
  const watch = ds.projects.filter((p) => p.health === 'ambar').length

  return (
    <>
      <PageHeader title="Proyectos" text={`${ds.projects.length} proyectos: ${risk} en riesgo y ${watch} con atención. Primero, los que peor van.`} />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-1.5">
          {(['todos', ...STATUSES] as const).map((s) => {
            const on = status === s
            const n = s === 'todos' ? byOwner.length : byOwner.filter((p) => p.status === s).length
            return (
              <button key={s} type="button" aria-pressed={on} onClick={() => set('estado', s)} className={cn('h-9 rounded-lg border px-3 text-sm font-medium', on ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card text-soft hover:bg-muted')}>
                {s === 'todos' ? 'Todos' : s === 'activo' ? 'Activos' : PROJECT_STATUS[s].label} <span className="tnum font-normal">{n}</span>
              </button>
            )
          })}
        </div>
        <Picker
          label="Responsable" value={owner} onChange={(v) => set('responsable', v)} className="sm:ml-auto"
          options={[{ value: 'todos', label: 'Todos los responsables' }, ...owners.map((p) => ({ value: p.id, label: p.name, hint: plural(ds.projects.filter((x) => x.ownerId === p.id).length, 'proyecto'), icon: <Avatar person={p} size={22} /> }))]}
        />
      </div>
      {rows.length === 0 ? (
        <EmptyState title="Ningún proyecto con estos filtros" action={<Button variant="outline" onClick={() => setParams({}, { replace: true })}>Quitar filtros</Button>} />
      ) : (
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((p) => <li key={p.id} className="min-w-0"><Tarjeta p={p} /></li>)}
        </ul>
      )}
    </>
  )
}

function Tarjeta({ p }: { p: Project }) {
  const { ds } = useHub()
  const waiting = projectDecisions(ds, p.id)
  const pending = [
    waiting.length ? `${waiting.length === 1 ? 'Espera la decisión' : 'Esperan las decisiones'} ${waiting.map((d) => d.code).join(', ')}` : '',
    p.openQuestions.length ? plural(p.openQuestions.length, 'pregunta abierta', 'preguntas abiertas') : '',
  ].filter(Boolean).join('. ')
  return (
    <Card className="group relative flex h-full flex-col p-5 transition-colors hover:border-ring">
      <div className="flex items-center justify-between gap-2">
        <HealthBadge health={p.health} />
        {p.status === 'activo' ? <span className="text-xs text-muted-foreground">{PROJECT_STATUS.activo.label}</span> : <ProjectStatusBadge status={p.status} />}
      </div>
      <h2 className="mt-3 text-[17px]"><Link to={`/proyectos/${p.id}`} className="after:absolute after:inset-0 after:rounded-xl group-hover:text-primary">{p.name}</Link></h2>
      <p className="text-[13px] text-muted-foreground">{orgOf(ds, p.orgId)?.name ?? 'Proyecto interno'}</p>
      <p className="mt-2 text-sm text-soft">{p.healthNote}</p>
      <div className="mt-auto pt-4">
        <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
          <Progress value={p.progress} label={`Avance de ${p.name}`} className="flex-1" />
          <span className="tnum">{p.progress} %</span>
        </div>
        <dl className="mt-3.5 space-y-1.5 text-[13px]">
          <div className="flex gap-2"><dt><Flag size={14} className="mt-[3px] text-muted-foreground" aria-hidden /><span className="sr-only">Próximo hito</span></dt><dd className="min-w-0"><span className="font-medium">{p.nextMilestone.title}</span>, {fmtDay(p.nextMilestone.date)}</dd></div>
          <div className="flex gap-2"><dt><CircleHelp size={14} className={cn('mt-[3px]', waiting.length ? 'text-primary' : 'text-muted-foreground')} aria-hidden /><span className="sr-only">Por decidir</span></dt><dd className={waiting.length ? 'font-medium text-primary' : 'text-muted-foreground'}>{pending || 'Nada por decidir'}</dd></div>
        </dl>
        <div className="mt-4 border-t pt-3 text-[13px]"><PersonChip id={p.ownerId} /></div>
      </div>
    </Card>
  )
}
