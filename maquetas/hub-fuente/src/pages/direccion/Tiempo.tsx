import { IA } from '@/nombre-asistente'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ProjectLink } from '@/components/shared'
import { Card, CardHeader } from '@/components/ui'
import { isFree, WEEKDAY } from '@/data/build'
import type { TimeKind } from '@/data/types'
import { TIME_KINDS, WEEKDAYS } from '@/lib/constants'
import { capital, fmtHours } from '@/lib/format'
import { orgOf, projectOf, timeByProject, weekTime } from '@/lib/selectors'
import { useHub } from '@/state/hub'

const sumKinds = (x: Record<TimeKind, number>) => TIME_KINDS.reduce((n, k) => n + x[k], 0)
const upTo = WEEKDAY === 0 ? 'del lunes' : `de lunes a ${WEEKDAYS[WEEKDAY].toLowerCase()}`
/** 8.25 → "8,3": una cifra decimal, como fmtHours. */
const num = (v: unknown) => (v == null ? '' : fmtHours(Number(v)).replace(' h', ''))

/** Mezcla con blanco: a diferencia de la opacidad, no deja ver las líneas de fondo. */
const tint = (hex: string) => `#${[1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * 0.36).toString(16).padStart(2, '0')).join('')}`

type Row = { weekday: number; label: string; planTotal: number | null; realTotal: number | null } & Record<string, number | string | null>

/** Horas por día: barra clara = plan, barra sólida = real. Los colores son los tipos de tiempo. */
export function PlanYReal() {
  const { ds, me, skin } = useHub()
  const week = weekTime(ds, me.id)
  const data: Row[] = week.map((d) => ({
    ...Object.fromEntries(TIME_KINDS.flatMap((k) => [[`p-${k}`, d.plan[k]], [`r-${k}`, d.real ? d.real[k] : null]])),
    label: d.label, weekday: d.weekday, planTotal: isFree(d.weekday) ? null : sumKinds(d.plan), realTotal: d.real ? sumKinds(d.real) : null,
  }))
  const done = week.filter((d) => d.real)
  const kinds = TIME_KINDS.map((k, i) => ({ kind: k, color: skin.chart[i], plan: done.reduce((n, d) => n + d.plan[k], 0), real: done.reduce((n, d) => n + d.real![k], 0) }))
  const focus = kinds.find((k) => k.kind === 'foco')!
  const max = Math.ceil((Math.max(...data.map((d) => Math.max(d.planTotal ?? 0, d.realTotal ?? 0))) + 0.5) / 2) * 2
  const title = focus.real < focus.plan ? `Foco: ${fmtHours(focus.plan - focus.real)} menos de lo planificado` : 'El foco va según el plan'
  const spoken = data.map((d) => `${WEEKDAYS[d.weekday]}: ${d.planTotal === null ? 'festivo' : `plan ${fmtHours(d.planTotal)}${d.realTotal === null ? '' : `, real ${fmtHours(d.realTotal)}`}`}`).join('. ')

  return (
    <Card>
      <CardHeader title={title} text={`Horas reales ${upTo}, frente a las planificadas`} />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 pb-4 sm:grid-cols-4">
        {kinds.map((k) => (
          <div key={k.kind} className="min-w-0">
            <dt className="flex items-center gap-1.5 text-[13px] whitespace-nowrap text-soft"><span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: k.color }} />{capital(k.kind)}</dt>
            <dd className="tnum mt-0.5"><span className="font-semibold">{fmtHours(k.real)}</span> <span className="text-[13px] text-muted-foreground">de {fmtHours(k.plan)}</span></dd>
          </div>
        ))}
      </dl>
      <div data-chart="plan-real" className="h-64 px-2" role="img" aria-label={`Horas por día, plan y real. ${spoken}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 12, left: 0, bottom: 0 }} barGap={3} barCategoryGap="22%" accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: 'var(--input)' }} tick={{ fontSize: 13, fill: 'var(--soft)' }} interval={0} />
            <YAxis width={44} domain={[0, max]} ticks={Array.from({ length: max / 2 + 1 }, (_, i) => i * 2)} tickFormatter={(v: number) => `${v} h`} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
            <Tooltip isAnimationActive={false} cursor={{ fill: 'var(--muted)' }} content={({ active, payload }) => (active && payload?.[0] ? <Detalle row={payload[0].payload as Row} colors={skin.chart} /> : null)} />
            {TIME_KINDS.map((k, i) => (
              <Bar key={`p-${k}`} dataKey={`p-${k}`} name={`${capital(k)}, plan`} stackId="plan" fill={tint(skin.chart[i])} stroke="var(--card)" strokeWidth={1} maxBarSize={36} isAnimationActive={false}>
                {i === TIME_KINDS.length - 1 && <LabelList dataKey="planTotal" position="top" formatter={num} style={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />}
              </Bar>
            ))}
            {TIME_KINDS.map((k, i) => (
              <Bar key={`r-${k}`} dataKey={`r-${k}`} name={`${capital(k)}, real`} stackId="real" fill={skin.chart[i]} stroke="var(--card)" strokeWidth={1} maxBarSize={36} isAnimationActive={false}>
                {i === TIME_KINDS.length - 1 && <LabelList dataKey="realTotal" position="top" formatter={num} style={{ fontSize: 12, fontWeight: 600, fill: 'var(--foreground)' }} />}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="px-5 pt-1 pb-4 text-[13px] text-muted-foreground">Barra clara: plan. Barra sólida: real. El real de hoy es una estimación hasta el cierre del día. {IA.El} lo calcula con la agenda; nadie apunta horas.{WEEKDAYS.map((l, d) => (isFree(d) ? ` El ${l.toLowerCase()} es festivo.` : '')).join('')} <span className="block">Fuente: datos de demostración.</span></p>
    </Card>
  )
}

function Detalle({ row, colors }: { row: Row; colors: string[] }) {
  return (
    <div className="rounded-lg border bg-card px-3 py-2 text-[13px] shadow-lg">
      <table className="tnum">
        <thead><tr><th className="text-left font-medium">{WEEKDAYS[row.weekday]}</th><th className="pl-4 text-right font-normal text-muted-foreground">Plan</th>{row.realTotal !== null && <th className="pl-4 text-right font-normal text-muted-foreground">Real</th>}</tr></thead>
        <tbody>
          {TIME_KINDS.map((k, i) => (
            <tr key={k}>
              <td><span aria-hidden className="mr-1.5 inline-block size-2 rounded-sm" style={{ background: colors[i] }} />{capital(k)}</td>
              <td className="pl-4 text-right">{fmtHours(Number(row[`p-${k}`]))}</td>
              {row.realTotal !== null && <td className="pl-4 text-right">{fmtHours(Number(row[`r-${k}`]))}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Las mismas horas, por proyecto. Barra = real; marca vertical = plan. */
export function PorProyecto() {
  const { ds, me, skin } = useHub()
  const rows = timeByProject(ds, me.id)
  const max = Math.max(...rows.flatMap((r) => [r.planH, r.realH]))
  // El cliente solo se añade si dos proyectos se llaman igual.
  const client = (r: (typeof rows)[number]) => (rows.filter((x) => x.name === r.name).length > 1 ? orgOf(ds, projectOf(ds, r.projectId)?.orgId)?.name : undefined)
  return (
    <Card>
      <CardHeader title="A qué va el tiempo" text={`Horas reales ${upTo}, por proyecto`} />
      <ul className="space-y-3.5 px-5 pb-4">
        {rows.map((r) => (
          <li key={r.projectId ?? 'sin-proyecto'}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">{r.projectId ? <><ProjectLink id={r.projectId} /> <span className="text-[13px] text-muted-foreground">{client(r)}</span></> : 'Equipo, correo y Slack'}</span>
              <span className="tnum shrink-0"><span className="font-semibold">{fmtHours(r.realH)}</span> <span className="text-[13px] text-muted-foreground">de {fmtHours(r.planH)}</span></span>
            </div>
            <div aria-hidden className="relative mt-1.5 h-3 rounded-sm bg-muted">
              <div className="h-full rounded-sm" style={{ width: `${(r.realH / max) * 100}%`, background: r.projectId ? skin.colors.primary : skin.chart[3] }} />
              <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-foreground" style={{ left: `${(r.planH / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="flex items-center gap-2 border-t px-5 py-3 text-[13px] text-muted-foreground"><span aria-hidden className="h-4 w-0.5 bg-foreground" />Horas planificadas</p>
    </Card>
  )
}
