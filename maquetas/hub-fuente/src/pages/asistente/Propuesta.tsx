import { IA } from '@/nombre-asistente'
import { ArrowRight, Check, CircleCheck, CircleX, Pencil } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { PersonChip, quotes, SourceChip } from '@/components/shared'
import { Badge, Button, Input, Textarea } from '@/components/ui'
import { say } from '@/data/build'
import type { Dataset, Proposal, ProposalChange, StageId, TaskStatus } from '@/data/types'
import { STAGES, stageLabel, TASK_STATUS, type Tone } from '@/lib/constants'
import { capital, fmtDay, fmtMinutes, fmtMoney, fmtWhen } from '@/lib/format'
import { orgOf, personOf, projectOf, taskOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { proposalOrg } from '@/pages/clientes/extra-data'
import { Campo, Select } from '@/pages/slack/campos'
import { useHub } from '@/state/hub'

type Values = Record<string, string | number>
const CONFIDENCE: Record<Proposal['confidence'], { label: string; tone: Tone; level: number }> = {
  alta: { label: 'Confianza alta', tone: 'ok', level: 3 },
  media: { label: 'Confianza media', tone: 'warn', level: 2 },
  baja: { label: 'Confianza baja', tone: 'bad', level: 1 },
}

/** Dónde se ve el dato que cambia. */
export function targetOf(ds: Dataset, p: Proposal, clientes: boolean): { kind: string; name: string; to: string | null } {
  const { type, id } = p.target
  const orgId = proposalOrg(ds, p)
  const orgTo = clientes && orgId ? `/clientes/${orgId}` : null
  if (type === 'org') return { kind: p.createContact ? 'Contacto nuevo' : 'Organización', name: orgOf(ds, id)?.name ?? '', to: orgTo }
  if (type === 'deal' || type === 'contract') return { kind: type === 'deal' ? 'Oportunidad' : 'Contrato', name: orgOf(ds, orgId)?.name ?? '', to: orgTo }
  const project = projectOf(ds, type === 'project' ? id : taskOf(ds, id)?.projectId)
  return { kind: p.createTask ? 'Tarea nueva' : type === 'task' ? 'Tarea' : 'Proyecto', name: project?.name ?? '', to: project ? `/proyectos/${project.id}` : null }
}

/** Valor listo para pantalla. */
const show = (c: ProposalChange, v: string | number): string => {
  if (c.input === 'importe') return fmtMoney(Number(v))
  if (c.input === 'fecha') return say(String(v))
  if (c.input === 'etapa') return stageLabel(v as StageId)
  if (c.field === 'status') return TASK_STATUS[v as TaskStatus]?.label ?? String(v)
  return String(v)
}
/** Lo que pone ahora en el registro. Se lee del dato, no del texto de la propuesta: así siempre es verdad. */
function current(ds: Dataset, p: Proposal, c: ProposalChange): string {
  const rows = { deal: ds.deals, org: ds.orgs, contract: ds.contracts, project: ds.projects, task: ds.tasks }[p.target.type] as { id: string }[]
  const raw = c.field.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], rows.find((r) => r.id === p.target.id))
  return raw === undefined ? c.from : show(c, raw as string | number)
}

function Editor({ c, value, onChange }: { c: ProposalChange; value: string | number; onChange: (v: string | number) => void }) {
  if (c.input === 'etapa') return <Select value={String(value) as StageId} onChange={onChange} options={STAGES.map((s) => ({ value: s.id, label: s.label }))} />
  if (c.field === 'status') return <Select value={String(value) as TaskStatus} onChange={onChange} options={(Object.keys(TASK_STATUS) as TaskStatus[]).map((s) => ({ value: s, label: TASK_STATUS[s].label }))} />
  if (c.input === 'importe') return <Input type="number" min={0} step={100} value={value} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} className="tnum" />
  if (c.input === 'fecha') return <Input type="date" value={value} onChange={(e) => onChange(e.target.value)} />
  return <Textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
}

/** Antes y después, uno al lado del otro. */
function Cambio({ label, from, to }: { label: string; from: string; to: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-1 px-3.5 py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)_1rem_minmax(0,1fr)] sm:items-baseline">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="text-sm text-muted-foreground line-through decoration-muted-foreground/50"><span className="sr-only">Antes: </span>{from}</dd>
      <ArrowRight size={14} className="self-center text-muted-foreground max-sm:hidden" aria-hidden />
      <dd className="text-sm font-semibold"><span className="sr-only">Después: </span>{to}</dd>
    </div>
  )
}
const Nuevo = ({ rows }: { rows: [label: string, value: ReactNode][] }) => (
  <>
    {rows.map(([label, value]) => (
      <div key={label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 px-3.5 py-2 text-sm">
        <dt className="text-[13px] text-muted-foreground">{label}</dt>
        <dd className="font-medium break-words">{value}</dd>
      </div>
    ))}
  </>
)

/** Una propuesta: qué cambia, por qué, la prueba y tres respuestas posibles. */
export function Propuesta({ p, highlight, onDone }: { p: Proposal; highlight?: boolean; onDone: (result: 'aceptada' | 'rechazada', edited: boolean) => void }) {
  const { ds, me, modules, actions } = useHub()
  const initial: Values = { ...Object.fromEntries(p.changes.map((c) => [c.field, c.value])), ...(p.createTask ? { title: p.createTask.title } : {}) }
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState<Values>(initial)
  const set = (k: string, v: string | number) => setValues((s) => ({ ...s, [k]: v }))
  const target = targetOf(ds, p, modules.clientes)
  const conf = CONFIDENCE[p.confidence]
  const valid = Object.values(values).every((v) => (typeof v === 'number' ? v > 0 : v.trim() !== ''))
  const edited = editing && Object.keys(initial).some((k) => values[k] !== initial[k])

  const accept = () => {
    actions.acceptProposal(p.id, editing ? values : undefined)
    onDone('aceptada', edited)
  }
  const reject = () => {
    actions.rejectProposal(p.id)
    onDone('rechazada', false)
  }
  return (
    <article id={`propuesta-${p.id}`} aria-label={p.title} className={cn('scroll-mt-32 rounded-xl border bg-card p-5 shadow-card max-sm:p-4', highlight && 'ring-2 ring-primary')}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-muted-foreground">
        <span>{target.kind}</span>
        {target.to ? <Link to={target.to} className="text-primary hover:underline">{target.name}</Link> : <span>{target.name}</span>}
        <span className="ml-auto inline-flex items-center gap-1.5">{p.forId === me.id ? <Badge tone="primary">Para ti</Badge> : <>Para <PersonChip id={p.forId} size={18} /></>}</span>
      </div>
      <h2 className="mt-2 text-[17px]">{quotes(p.title)}</h2>
      <p className="mt-1 text-sm text-soft">{p.why}</p>

      {editing ? (
        <div className="mt-3.5 grid grid-cols-1 gap-3 rounded-lg border border-primary/35 bg-primary-soft p-3.5">
          {p.changes.map((c) => <Campo key={c.field} label={`${c.label}${c.input === 'importe' ? ' (euros)' : ''}, ahora «${current(ds, p, c)}»`}><Editor c={c} value={values[c.field]} onChange={(v) => set(c.field, v)} /></Campo>)}
          {p.createTask && <Campo label="Título de la tarea"><Textarea rows={2} value={values.title} onChange={(e) => set('title', e.target.value)} /></Campo>}
        </div>
      ) : (
        <dl className="mt-3.5 divide-y rounded-lg border bg-background/60">
          {p.changes.map((c) => <Cambio key={c.field} label={c.label} from={c.field === 'about' ? c.from : current(ds, p, c)} to={c.field === 'about' ? c.to : show(c, c.value)} />)}
          {p.createTask && <Nuevo rows={[['Tarea', p.createTask.title], ['Quién', personOf(ds, p.createTask.assigneeId)?.name], ['Para', p.createTask.due ? capital(fmtDay(p.createTask.due)) : 'Sin fecha'], ['Tiempo', fmtMinutes(p.createTask.estimateMin)]]} />}
          {p.createContact && <Nuevo rows={[['Nombre', p.createContact.name], ['Cargo', p.createContact.role], ['Correo', p.createContact.email]]} />}
        </dl>
      )}

      <div className="mt-4">
        <h3 className="font-sans text-[13px] font-medium tracking-normal text-muted-foreground">En qué se basa</h3>
        <ul className="mt-1.5 space-y-2">
          {p.evidence.map((e) => (
            <li key={e.quote} className="text-sm">
              <q className="text-soft">{e.quote}</q>
              <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground"><SourceChip source={e.source} />{e.source.kind === 'slack' && fmtWhen(e.at)}</span>
            </li>
          ))}
        </ul>
      </div>

      <footer className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
        <span className="mr-auto inline-flex items-center gap-2 text-[13px] text-soft max-sm:mb-1 max-sm:w-full" title={`Cómo de segura es la prueba, según ${IA.el}`}>
          <span className="flex gap-0.5" aria-hidden>{[1, 2, 3].map((n) => <span key={n} className={cn('h-2.5 w-1.5 rounded-sm', n > conf.level ? 'bg-input' : conf.tone === 'ok' ? 'bg-ok' : conf.tone === 'warn' ? 'bg-warn' : 'bg-bad')} />)}</span>
          {conf.label}
        </span>
        {editing ? (
          <>
            <Button size="sm" className="max-sm:h-10 max-sm:flex-1" variant="ghost" onClick={() => { setEditing(false); setValues(initial) }}>Cancelar</Button>
            <Button size="sm" className="max-sm:h-10 max-sm:flex-1" disabled={!valid} onClick={accept}><Check size={15} aria-hidden />{edited ? 'Guardar y aceptar' : 'Aceptar'}</Button>
          </>
        ) : (
          <>
            <Button size="sm" className="max-sm:h-10 max-sm:flex-1" variant="ghost" onClick={reject}>Rechazar</Button>
            {!p.createContact && <Button size="sm" className="max-sm:h-10 max-sm:flex-1" variant="outline" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden />Editar</Button>}
            <Button size="sm" className="max-sm:h-10 max-sm:flex-1" onClick={accept}><Check size={15} aria-hidden />Aceptar</Button>
          </>
        )}
      </footer>
    </article>
  )
}

/** Lo que queda en su sitio después de contestar, con el camino al dato cambiado. */
export function Contestada({ p, result, edited }: { p: Proposal; result: 'aceptada' | 'rechazada'; edited: boolean }) {
  const { ds, modules } = useHub()
  const ok = result === 'aceptada'
  const target = targetOf(ds, p, modules.clientes)
  return (
    <div className={cn('animate-rise flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3 text-sm', ok ? 'bg-ok-soft' : 'bg-muted')}>
      {ok ? <CircleCheck size={17} className="shrink-0 text-ok" aria-hidden /> : <CircleX size={17} className="shrink-0 text-muted-foreground" aria-hidden />}
      <span className="min-w-0 flex-1 basis-60"><span className="font-medium">{ok ? (edited ? 'Aceptada con cambios' : 'Aceptada') : 'Rechazada'}.</span> {p.title}</span>
      {ok && target.to && <Link to={target.to} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">Ver el cambio<ArrowRight size={14} aria-hidden /></Link>}
    </div>
  )
}
