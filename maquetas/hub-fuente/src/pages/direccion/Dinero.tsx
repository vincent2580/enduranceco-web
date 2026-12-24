import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Card, CardHeader } from '@/components/ui'
import { OPEN_STAGES } from '@/lib/constants'
import { fmtMoney, plural } from '@/lib/format'
import { contractsEndingSoon, money } from '@/lib/selectors'
import { useHub } from '@/state/hub'

/** 12400 → "12,4" */
const mil = (v: unknown) => (Number(v) / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })

/** Contratado, facturado y en negociación, y lo facturado por mes. Todos los importes son inventados. */
export function Dinero() {
  const { ds, skin } = useHub()
  const m = money(ds)
  const pct = Math.round((m.invoiced / m.contracted) * 100)
  const deals = ds.deals.filter((d) => OPEN_STAGES.includes(d.stage)).length
  const ending = contractsEndingSoon(ds).length
  const last = m.byMonth.length - 1
  return (
    <Card>
      <CardHeader title="Dinero" action={<Badge tone="warn">Importes inventados</Badge>} />
      <div className="px-5">
        <p className="text-[13px] text-muted-foreground">Contratado</p>
        <p className="tnum font-heading text-[26px] leading-tight font-semibold tracking-tight">{fmtMoney(m.contracted)}</p>
        <div aria-hidden className="mt-2.5 h-3 overflow-hidden rounded-sm bg-muted"><div className="h-full rounded-sm bg-primary" style={{ width: `${pct}%` }} /></div>
        <dl className="tnum mt-2 grid grid-cols-2 gap-3">
          <div><dt className="text-[13px] text-muted-foreground">Facturado ({pct} %)</dt><dd className="font-semibold text-primary">{fmtMoney(m.invoiced)}</dd></div>
          <div><dt className="text-[13px] text-muted-foreground">Por facturar</dt><dd className="font-semibold">{fmtMoney(m.contracted - m.invoiced)}</dd></div>
        </dl>
        <div className="mt-4 border-t pt-4">
          <p className="text-[13px] text-muted-foreground">En negociación, sin firmar</p>
          <p className="tnum font-semibold">{fmtMoney(m.pipeline)} <span className="text-[13px] font-normal text-muted-foreground">en {plural(deals, 'oportunidad', 'oportunidades')}</span></p>
        </div>
      </div>
      <h3 className="mt-4 border-t px-5 pt-4 text-sm">Facturado por mes, en miles de €</h3>
      <div data-chart="facturado" className="h-44 px-3 pt-1" role="img" aria-label={`Facturado por mes: ${m.byMonth.map((x) => `${x.month} ${fmtMoney(x.value)}`).join(', ')}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={m.byMonth} margin={{ top: 20, right: 8, left: 8, bottom: 0 }} accessibilityLayer={false}>
            <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: 'var(--input)' }} tick={{ fontSize: 13, fill: 'var(--soft)' }} interval={0} />
            <YAxis hide domain={[0, 'dataMax']} />
            <Tooltip isAnimationActive={false} cursor={{ fill: 'var(--muted)' }} content={({ active, payload }) => (active && payload?.[0] ? <p className="tnum rounded-lg border bg-card px-3 py-2 text-[13px] shadow-lg">{payload[0].payload.month}: <strong className="font-semibold">{fmtMoney(payload[0].payload.value)}</strong></p> : null)} />
            <Bar dataKey="value" name="Facturado" maxBarSize={38} minPointSize={1} radius={[3, 3, 0, 0]} isAnimationActive={false}>
              {m.byMonth.map((x, i) => <Cell key={x.month} fill={skin.colors.primary} fillOpacity={i === last ? 0.45 : 1} />)}
              <LabelList dataKey="value" position="top" formatter={mil} style={{ fontSize: 12, fontWeight: 600, fill: 'var(--foreground)' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="px-5 pt-1 pb-4 text-[13px] text-muted-foreground">El mes actual, en claro, sigue abierto.{ending > 0 && ` ${plural(ending, 'contrato acaba', 'contratos acaban')} en menos de 60 días.`} <span className="block">Fuente: datos de demostración.</span></p>
    </Card>
  )
}
