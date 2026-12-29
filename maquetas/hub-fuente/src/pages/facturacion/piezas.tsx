import type { ReactNode } from 'react'
import { SubNav } from '@/components/layout/SubNav'
import { PageHeader } from '@/components/shared'
import { Badge, Card, CardHeader } from '@/components/ui'
import type { Invoice } from '@/data/types'
import { estadoDe, type MesDinero, retraso, TONO } from '@/lib/dinero'
import { fmtMoney, plural } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useHub } from '@/state/hub'

export function Cabecera({ title, text, actions }: { title: string; text?: ReactNode; actions?: ReactNode }) {
  return <><SubNav de="/facturacion" inicio="Resumen" /><PageHeader title={title} text={text} actions={actions} /></>
}
const cent = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** 1234.5 → "1.234,50 €". En las facturas, siempre con céntimos. */
export const euros = (n: number) => `${cent.format(n)} €`

export function Cifra({ label, value, note, tone, onClick, active }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'ok' | 'bad' | 'warn'; onClick?: () => void; active?: boolean }) {
  const inside = (
    <>
      <span className="block text-[13px] text-muted-foreground">{label}</span>
      <span className={cn('tnum mt-0.5 block font-heading text-[26px] leading-tight font-semibold tracking-tight', tone === 'ok' && 'text-ok', tone === 'bad' && 'text-bad', tone === 'warn' && 'text-warn')}>{value}</span>
      {note && <span className="mt-1 block text-[13px] text-muted-foreground">{note}</span>}
    </>
  )
  const c = cn('block w-full rounded-xl border bg-card px-5 py-4 text-left shadow-card', active && 'border-primary ring-1 ring-primary')
  return onClick ? <button type="button" onClick={onClick} aria-pressed={active} className={cn(c, 'transition-colors hover:border-ring')}>{inside}</button> : <div className={c}>{inside}</div>
}
export const EstadoFactura = ({ f }: { f: Invoice }) => <Badge tone={TONO[estadoDe(f)]}>{estadoDe(f)}{retraso(f) > 0 && ` hace ${plural(retraso(f), 'día')}`}</Badge>

const mil = (v: number) => (v ? `${Math.round(v / 1000)} mil` : '0')
/** Ingresos y gastos por mes, sin IVA. */
export function GraficoMeses({ data, className }: { data: MesDinero[]; className?: string }) {
  const { skin } = useHub()
  const GASTO = '#93a1b5'
  // Escala con números redondos.
  const max = Math.max(1, ...data.flatMap((m) => [m.ingresos, m.gastos])), paso = max > 60000 ? 20000 : max > 20000 ? 10000 : max > 8000 ? 5000 : 2000, tope = Math.ceil(max / paso) * paso
  return (
    <div data-chart="ingresos-gastos" className={cn('h-64', className)} role="img" aria-label={`Ingresos y gastos por mes: ${data.map((m) => `${m.label} ${fmtMoney(m.ingresos)} y ${fmtMoney(m.gastos)}`).join(', ')}.`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={2} barCategoryGap="28%" accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
          <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: 'var(--input)' }} tick={{ fontSize: 12, fill: 'var(--soft)' }} interval={0} />
          <YAxis width={46} domain={[0, tope]} ticks={Array.from({ length: tope / paso + 1 }, (_, i) => i * paso)} tickLine={false} axisLine={false} tickFormatter={mil} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
          <Tooltip
            isAnimationActive={false} cursor={{ fill: 'var(--muted)' }}
            content={({ active, payload }) => {
              const m = payload?.[0]?.payload as MesDinero | undefined
              return active && m ? <dl className="tnum grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 rounded-lg border bg-card px-3 py-2 text-[13px] shadow-lg"><dt>Ingresos</dt><dd className="text-right font-semibold">{fmtMoney(m.ingresos)}</dd><dt>Gastos</dt><dd className="text-right font-semibold">{fmtMoney(m.gastos)}</dd><dt>Margen</dt><dd className="text-right font-semibold">{fmtMoney(m.ingresos - m.gastos)}</dd></dl> : null
            }}
          />
          <Bar dataKey="ingresos" name="Ingresos" fill={skin.colors.primary} maxBarSize={22} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="gastos" name="Gastos" fill={GASTO} maxBarSize={22} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
export const Leyenda = () => (
  <ul className="flex gap-4 text-[13px] text-soft">
    <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-primary" />Ingresos</li>
    <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm" style={{ background: '#93a1b5' }} />Gastos</li>
  </ul>
)
/** Barras horizontales con nombre e importe. */
export function Reparto({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="grid gap-2.5 text-sm">
      {rows.map((r) => (
        <li key={r.label}>
          <span className="flex justify-between gap-3"><span>{r.label}</span><span className="tnum font-medium">{fmtMoney(r.value)}</span></span>
          <span aria-hidden className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(r.value / max) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  )
}
export const Caja = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => <Card className="flex min-w-0 flex-col"><CardHeader title={title} action={action} /><div className="flex-1 px-5 pb-5">{children}</div></Card>
