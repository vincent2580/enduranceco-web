import { ArrowRight, Circle, CircleCheck, Clock, Palmtree } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Avatar, ProjectLink } from '@/components/shared'
import { Badge, Button, Card, Progress } from '@/components/ui'
import type { Goal, Person } from '@/data/types'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

function Objetivos({ goals, dark }: { goals: Goal[]; dark?: boolean }) {
  return (
    <ul className="mt-1.5 space-y-1.5 text-sm">
      {goals.map((g) => (
        <li key={g.text} className="flex gap-2">
          {g.done ? <CircleCheck size={16} className={cn('mt-0.5 shrink-0', dark ? 'text-signal' : 'text-primary')} aria-hidden /> : <Circle size={16} className={cn('mt-0.5 shrink-0', dark ? 'text-sidebar-muted' : 'text-muted-foreground')} aria-hidden />}
          <span className={cn(g.done && (dark ? 'text-sidebar-muted' : 'text-muted-foreground'))}>{g.text}{g.done && <span className="sr-only"> (hecho)</span>}</span>
        </li>
      ))}
    </ul>
  )
}

export function Persona({ p }: { p: Person }) {
  const { me, actions } = useHub()
  const go = useNavigate()
  const away = p.availability !== 'disponible'
  const holiday = p.availability === 'vacaciones'
  return (
    <Card data-visita="persona" className="flex h-full flex-col p-5">
      <div className="flex items-start gap-3">
        <Avatar person={p} size={42} />
        <div className="min-w-0 flex-1">
          <h2 className="text-base">{p.name}{p.id === me.id && <span className="font-sans text-[13px] font-normal tracking-normal text-muted-foreground"> (tú)</span>}</h2>
          <p className="text-[13px] text-muted-foreground">{p.role}</p>
        </div>
        {away && <Badge tone="info">{holiday ? <Palmtree size={12} aria-hidden /> : <Clock size={12} aria-hidden />}{holiday ? 'De vacaciones' : 'Ausente'}</Badge>}
      </div>
      <div className="mt-4 text-sm">
        {away && <p className="mb-2 rounded-lg bg-info-soft px-3 py-2 text-[13px] text-info">{p.availabilityNote}</p>}
        {!holiday && (
          <>
            <h3 className="font-sans text-[13px] font-normal tracking-normal text-muted-foreground">{away ? 'Lo último en lo que estaba' : 'Ahora'}</h3>
            <p className="font-medium">{p.now}</p>
          </>
        )}
        {p.nowProjectId && <p className="text-[13px]"><ProjectLink id={p.nowProjectId} /></p>}
      </div>
      <div className="mt-4 border-t pt-3.5">
        <h3 className="font-sans text-[13px] font-normal tracking-normal text-muted-foreground">Objetivos de la semana, {p.goals.filter((g) => g.done).length} de {p.goals.length}</h3>
        <Objetivos goals={p.goals} />
      </div>
      <div className="mt-auto pt-4">
        <Button variant="ghost" size="sm" className="-ml-3" onClick={() => { actions.setPerson(p.id); go('/hoy') }}>
          {p.id === me.id ? 'Ver mi día' : 'Ver su día'}<ArrowRight size={14} aria-hidden />
        </Button>
      </div>
    </Card>
  )
}

/** El asistente no es una persona: enseña sus trabajos en marcha. */
export function AsistenteCard() {
  const { ds, modules } = useHub()
  const asistente = ds.people.find((p) => p.isAgent)!
  return (
    <section className="on-dark flex h-full flex-col rounded-xl bg-sidebar p-5 text-sidebar-foreground">
      <div className="flex items-start gap-3">
        <Avatar person={asistente} size={42} className="ring-1 ring-white/25" />
        <div><h2 className="text-base">{asistente.name}</h2><p className="text-[13px] text-sidebar-muted">{asistente.role}</p></div>
      </div>
      <h3 className="mt-4 font-sans text-[13px] font-normal tracking-normal text-sidebar-muted">Trabajando en</h3>
      <ul className="mt-1.5 space-y-3 text-sm">
        {ds.asistenteJobs.slice(0, 3).map((j) => (
          <li key={j.id}>
            <div className="flex justify-between gap-3"><span>{j.text}</span><span className="tnum shrink-0 whitespace-nowrap text-sidebar-muted">{j.progress} %</span></div>
            <Progress value={j.progress} label={j.text} className="mt-1.5 bg-sidebar-raised [&>div]:bg-signal" />
          </li>
        ))}
      </ul>
      <div className="mt-4 border-t border-white/10 pt-3.5">
        <h3 className="font-sans text-[13px] font-normal tracking-normal text-sidebar-muted">Objetivos de la semana, {asistente.goals.filter((g) => g.done).length} de {asistente.goals.length}</h3>
        <Objetivos goals={asistente.goals} dark />
      </div>
      {modules.asistente && <div className="mt-auto pt-4"><Button asChild variant="dark" size="sm"><Link to="/asistente">Ver qué propone<ArrowRight size={14} aria-hidden /></Link></Button></div>}
    </section>
  )
}
