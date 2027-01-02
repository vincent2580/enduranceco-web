/** Piezas del Hub que usan varias pantallas. Todas leen el aspecto y la persona con useHub(). */
import { Bot, CalendarDays, Check, ContactRound, FileText, Hash, ListChecks, Mail, Mic, PenLine } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Health, Person, ProjectStatus, Source, Task, TaskStatus } from '@/data/types'
import { HEALTH, PROJECT_STATUS, TASK_STATUS } from '@/lib/constants'
import { daysFromToday, fmtDay } from '@/lib/format'
import { orgOf, personOf, projectOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Badge } from './ui'

/** Título de pantalla, texto corto y acciones. Una por página. */
export function PageHeader({ title, text, actions, eyebrow }: { title: ReactNode; text?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-72">
        {eyebrow && <div className="mb-1 text-[13px] text-muted-foreground">{eyebrow}</div>}
        <h1 className="text-2xl sm:text-[28px]">{title}</h1>
        {text && <p className="mt-1.5 max-w-[112ch] text-pretty text-soft">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function Avatar({ person, size = 28, className }: { person: Person; size?: number; className?: string }) {
  return (
    <span aria-hidden title={person.name} className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white', person.isAgent && 'rounded-lg', className)} style={{ width: size, height: size, background: person.color, fontSize: Math.max(10, size * 0.38) }}>
      {person.isAgent ? <Bot size={size * 0.58} /> : person.initials}
    </span>
  )
}
/** Avatar con nombre. */
export function PersonChip({ id, size = 22, className }: { id: string; size?: number; className?: string }) {
  const { ds } = useHub()
  const p = personOf(ds, id)
  if (!p) return null
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <Avatar person={p} size={size} />
      <span className="truncate">{p.name}</span>
    </span>
  )
}
/** Varios avatares solapados. */
export function AvatarStack({ ids, size = 26 }: { ids: string[]; size?: number }) {
  const { ds } = useHub()
  const people = ids.map((id) => personOf(ds, id)).filter((p): p is Person => !!p)
  return (
    <span className="inline-flex" role="img" aria-label={people.map((p) => p.name).join(', ')}>
      {people.map((p, i) => (
        <Avatar key={p.id} person={p} size={size} className={size < 24 ? cn('ring-1 ring-card', i > 0 && 'ml-px') : cn('ring-2 ring-card', i > 0 && '-ml-0.5')} />
      ))}
    </span>
  )
}

const HEALTH_COLOR: Record<Health, string> = { verde: 'bg-ok', ambar: 'bg-warn', rojo: 'bg-bad' }
/** Semáforo con texto: el color nunca va solo. */
export function HealthBadge({ health, className }: { health: Health; className?: string }) {
  const h = HEALTH[health]
  return (
    <Badge tone={h.tone} className={className}>
      <span className={cn('size-1.5 rounded-full', HEALTH_COLOR[health])} aria-hidden />
      {h.label}
    </Badge>
  )
}
export const ProjectStatusBadge = ({ status }: { status: ProjectStatus }) => <Badge tone={PROJECT_STATUS[status].tone}>{PROJECT_STATUS[status].label}</Badge>
export const TaskStatusBadge = ({ status }: { status: TaskStatus }) => <Badge tone={TASK_STATUS[status].tone}>{TASK_STATUS[status].label}</Badge>

const SOURCE_ICON = { correo: Mail, reunion: Mic, slack: Hash, jira: ListChecks, calendario: CalendarDays, documento: FileText, crm: ContactRound, manual: PenLine }
/** De dónde viene un dato: "correo del 12 dic". */
export function SourceChip({ source, className }: { source: Source; className?: string }) {
  const Icon = SOURCE_ICON[source.kind]
  return (
    <span className={cn('inline-flex max-w-full items-center gap-1 rounded-md border bg-card px-1.5 py-0.5 text-xs text-muted-foreground', className)}>
      <Icon size={12} className="shrink-0" aria-hidden />
      <span className="truncate">{source.label}</span>
    </span>
  )
}

/** Comillas tipográficas: la recta de Space Grotesk se dibuja como si cerrara. */
export const quotes = (s: string): string => s.replace(/"([^"]*)"/g, '«$1»')

/** Texto de un mensaje con las menciones @{id} pintadas. */
export function MessageText({ text, className }: { text: string; className?: string }) {
  const { ds, me } = useHub()
  return (
    <span className={cn('whitespace-pre-wrap', className)}>
      {text.split(/(@\{[\w-]+\})/g).map((part, i) => {
        const id = part.match(/^@\{([\w-]+)\}$/)?.[1]
        if (!id) return part
        return (
          <span key={i} className={cn('rounded px-1 font-medium', id === me.id ? 'bg-warn-soft text-warn' : 'bg-primary-soft text-primary')}>
            @{personOf(ds, id)?.name ?? id}
          </span>
        )
      })}
    </span>
  )
}

export function ProjectLink({ id, className }: { id: string | null | undefined; className?: string }) {
  const { ds } = useHub()
  const p = projectOf(ds, id)
  return p ? <Link to={`/proyectos/${p.id}`} className={cn('text-primary hover:underline', className)}>{p.name}</Link> : null
}
/** Enlace a la ficha del cliente. Si el módulo Clientes está apagado, solo el nombre. */
export function OrgLink({ id, className }: { id: string | null | undefined; className?: string }) {
  const { ds, modules } = useHub()
  const o = orgOf(ds, id)
  if (!o) return null
  return modules.clientes ? <Link to={`/clientes/${o.id}`} className={cn('text-primary hover:underline', className)}>{o.name}</Link> : <span className={className}>{o.name}</span>
}

/** Vencimiento de una tarea. En rojo solo si ya pasó y no está hecha. */
export function DueText({ task }: { task: Task }) {
  if (!task.due) return <span className="text-muted-foreground">Sin fecha</span>
  const late = task.status !== 'done' && daysFromToday(task.due) < 0
  return <span className={late ? 'font-medium text-bad' : 'text-muted-foreground'}>{late ? `Venció ${fmtDay(task.due)}` : `Para ${fmtDay(task.due)}`}</span>
}

/** Botón redondo para marcar una tarea como hecha (o volver a abrirla). */
export function TaskCheck({ task, size = 22 }: { task: Task; size?: number }) {
  const { actions } = useHub()
  const done = task.status === 'done'
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={`Hecha: ${task.title}`}
      onClick={() => actions.setTaskStatus(task.id, done ? 'todo' : 'done')}
      className={cn('relative inline-flex shrink-0 items-center justify-center rounded-full border-2 transition-colors after:absolute after:-inset-2.5', done ? 'border-primary bg-primary text-primary-foreground' : 'border-input text-transparent hover:border-primary hover:text-primary')}
      style={{ width: size, height: size }}
    >
      <Check size={size * 0.62} strokeWidth={3} />
    </button>
  )
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed px-4 py-6 text-center">
      <p className="font-medium">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-[46ch] text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
