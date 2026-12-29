import type { ReactNode } from 'react'
import { SubNav } from '@/components/layout/SubNav'
import { LeyendaSeries, Lineas } from '@/components/graficas'
import { PageHeader } from '@/components/shared'
import { Badge, Card, CardHeader } from '@/components/ui'
import type { Invoice } from '@/data/types'
import { estadoDe, type MesDinero, retraso, TONO } from '@/lib/dinero'
import { capital, fmtMoney, plural } from '@/lib/format'
import { cn } from '@/lib/utils'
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
const GASTO = '#93a1b5'
/** Ingresos y gastos por mes, sin IVA. */
export function GraficoMeses({ data, alto }: { data: MesDinero[]; alto?: number }) {
  const { skin } = useHub()
  return <Lineas aria="Ingresos y gastos por mes." labels={data.map((m) => m.label)} titulos={data.map((m) => capital(m.label))} eje={mil} alto={alto} series={[{ name: 'Ingresos', color: skin.colors.primary, data: data.map((m) => m.ingresos), ver: (i) => fmtMoney(data[i].ingresos) }, { name: 'Gastos', color: GASTO, data: data.map((m) => m.gastos), ver: (i) => fmtMoney(data[i].gastos) }]} extra={(i) => <><dt>Margen</dt><dd className="text-right font-semibold">{fmtMoney(data[i].ingresos - data[i].gastos)}</dd></>} />
}
export const Leyenda = () => <LeyendaSeries series={[{ name: 'Ingresos', color: 'var(--primary)' }, { name: 'Gastos', color: GASTO }]} />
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
