import { ArrowLeft, ArrowRight, ListChecks } from 'lucide-react'
import { type HTMLAttributes, useState } from 'react'
import { Lista } from '@/components/acciones/Lista'
import { DueText, PersonChip, SourceChip, TaskStatusBadge } from '@/components/shared'
import { BarraTablero, type Col, FaseTablero, ListaTablero, useArrastre, useTablero } from '@/components/tablero'
import { Badge, Button, Dialog } from '@/components/ui'
import type { Project, Task, TaskStatus } from '@/data/types'
import { TASK_STATUS } from '@/lib/constants'
import { fmtDate, fmtMinutes } from '@/lib/format'
import { personOf, projectTasks, taskOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'Por hacer' },
  { id: 'doing', title: 'En curso' },
  { id: 'done', title: 'Hechas' },
]
const PRIORITY = { alta: 'Prioridad alta', media: 'Prioridad media', baja: 'Prioridad baja' }

/** Tablero de tareas. Se mueven con las flechas o arrastrando. Un clic en el título abre el detalle. */
export function Tareas({ p }: { p: Project }) {
  const { ds, actions } = useHub()
  const { items } = useAcciones()
  const [openId, setOpenId] = useState<string | null>(null)
  const move = (id: string, s: string) => { if (taskOf(ds, id)?.status !== s) actions.setTaskStatus(id, s as TaskStatus) }
  const arrastre = useArrastre(move)
  const cols: Col<Task>[] = [
    { id: 'tarea', label: 'Tarea', tipo: 'texto', valor: (t) => t.title, ver: (t) => <button type="button" onClick={() => setOpenId(t.id)} className="text-left font-medium hover:text-primary hover:underline">{t.title}</button> },
    { id: 'estado', label: 'Estado', tipo: 'lista', valor: (t) => COLUMNS.find((c) => c.id === t.status)!.title, orden: COLUMNS.map((c) => c.title), ver: (t) => <FaseTablero valor={t.status} fases={COLUMNS.map((c) => ({ id: c.id, label: c.title }))} nombre={t.title} mover={(s) => move(t.id, s)} /> },
    { id: 'responsable', label: 'Responsable', tipo: 'lista', valor: (t) => personOf(ds, t.assigneeId)?.name, ver: (t) => <PersonChip id={t.assigneeId} /> },
    { id: 'vence', label: 'Para', tipo: 'fecha', valor: (t) => t.due, ver: (t) => (t.due ? t.status === 'done' ? fmtDate(t.due) : <DueText task={t} /> : '') },
    { id: 'prioridad', label: 'Prioridad', tipo: 'lista', valor: (t) => ({ alta: 'Alta', media: 'Media', baja: 'Baja' })[t.priority], orden: ['Alta', 'Media', 'Baja'] },
    { id: 'tiempo', label: 'Tiempo', tipo: 'num', unidad: 'min', valor: (t) => t.estimateMin, ver: (t) => fmtMinutes(t.estimateMin), suma: fmtMinutes },
  ]
  const tasks = projectTasks(ds, p.id).sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'))
  const tb = useTablero({ id: 'tareas', filas: tasks, cols })
  const open = taskOf(ds, openId)
  return (
    <>
      <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-soft">
        <Badge tone="info"><ListChecks size={12} aria-hidden />Sincronizado con Jira (simulado)</Badge>
        Si mueves una tarea aquí, se mueve también en Jira.
      </p>
      <BarraTablero tb={tb} />
      {tb.vista === 'lista' ? <ListaTablero tb={tb} clave={(t) => t.id} abrir={(t) => setOpenId(t.id)} nada="Ninguna tarea" /> :
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-start">
        {COLUMNS.map((c, i) => {
          const rows = tb.filas.filter((t) => t.status === c.id)
          return (
            <section
              key={c.id} aria-label={c.title} {...arrastre.columna(c.id)}
              className="min-w-0 rounded-xl border bg-muted p-3 md:min-h-64"
            >
              <h2 className="flex items-center gap-2 px-1 pb-3 text-sm">{c.title}<span className="tnum font-sans text-[13px] font-normal tracking-normal text-muted-foreground">{rows.length}</span></h2>
              {rows.length === 0 && <p className="px-1 pb-2 text-[13px] text-muted-foreground">Ninguna tarea</p>}
              <ul className="space-y-2.5">
                {rows.map((t) => <Tarjeta key={t.id} t={t} arrastre={arrastre.tarjeta(t.id)} prev={COLUMNS[i - 1]?.id} next={COLUMNS[i + 1]?.id} onOpen={() => setOpenId(t.id)} />)}
              </ul>
            </section>
          )
        })}
      </div>}
      {p.orgId && (
        <section className="mt-6">
          <h2 className="text-base">Con el cliente</h2>
          <Lista sinCliente rows={items.filter((i) => i.orgId === p.orgId && i.from !== 'proyecto' && !i.done)} empty="Sin tareas ni acciones pendientes." />
        </section>
      )}
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(null)} title={open?.title ?? ''} text={open ? `${open.id}, ${p.name}` : undefined}>
        {open && <Detalle t={open} />}
      </Dialog>
    </>
  )
}

function Tarjeta({ t, prev, next, onOpen, arrastre }: { t: Task; arrastre: HTMLAttributes<HTMLElement>; prev?: TaskStatus; next?: TaskStatus; onOpen: () => void }) {
  const { actions } = useHub()
  const steps = t.checklist.filter((c) => c.done).length
  return (
    <li {...arrastre} className="rounded-lg border bg-card p-3.5 shadow-card">
      <p className="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span className="font-mono">{t.id}</span>{t.priority === 'alta' && t.status !== 'done' && <Badge tone="warn">Alta</Badge>}</p>
      <button type="button" onClick={onOpen} className="mt-1 text-left text-sm font-medium hover:text-primary hover:underline">{t.title}</button>
      <p className="mt-1.5 flex flex-wrap gap-x-3 text-[13px] text-muted-foreground">
        {t.status !== 'done' && <DueText task={t} />}
        {t.checklist.length > 0 && <span className="tnum">{steps} de {t.checklist.length} pasos</span>}
      </p>
      <div className="mt-2.5 flex items-center justify-between gap-2 text-[13px]">
        <PersonChip id={t.assigneeId} />
        <span className="flex gap-1">
          {prev && <Button variant="ghost" size="icon-sm" className="max-md:size-10" aria-label={`Mover ${t.id} a ${TASK_STATUS[prev].label}`} title={`Mover a ${TASK_STATUS[prev].label}`} onClick={() => actions.setTaskStatus(t.id, prev)}><ArrowLeft size={15} /></Button>}
          {next && <Button variant="ghost" size="icon-sm" className="max-md:size-10" aria-label={`Mover ${t.id} a ${TASK_STATUS[next].label}`} title={`Mover a ${TASK_STATUS[next].label}`} onClick={() => actions.setTaskStatus(t.id, next)}><ArrowRight size={15} /></Button>}
        </span>
      </div>
    </li>
  )
}

function Detalle({ t }: { t: Task }) {
  const { actions } = useHub()
  return (
    <div className="text-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <TaskStatusBadge status={t.status} />
        <PersonChip id={t.assigneeId} />
        {t.status !== 'done' && <DueText task={t} />}
        <span className="text-muted-foreground">{PRIORITY[t.priority]}, {fmtMinutes(t.estimateMin)}</span>
      </div>
      {t.source && <p className="mt-3 flex flex-wrap items-center gap-2 text-muted-foreground">Salió de <SourceChip source={t.source} /></p>}
      <h3 className="mt-5 mb-1 text-sm">Pasos</h3>
      {t.checklist.length === 0 ? <p className="text-muted-foreground">Esta tarea no tiene pasos.</p> : (
        <ul>
          {t.checklist.map((c, i) => (
            <li key={c.text}>
              <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-1 hover:bg-muted">
                <input type="checkbox" checked={c.done} onChange={() => actions.toggleCheck(t.id, i)} className="size-4.5 accent-primary" />
                <span className={cn(c.done && 'text-muted-foreground line-through')}>{c.text}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
        {COLUMNS.filter((c) => c.id !== t.status).map((c) => (
          <Button key={c.id} size="sm" variant={c.id === 'done' ? 'default' : 'outline'} onClick={() => actions.setTaskStatus(t.id, c.id)}>{c.id === 'done' ? 'Marcar como hecha' : `Pasar a «${TASK_STATUS[c.id].label}»`}</Button>
        ))}
      </div>
    </div>
  )
}
