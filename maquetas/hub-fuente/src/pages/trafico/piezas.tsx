import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { SubNav } from '@/components/layout/SubNav'
import { LeyendaSeries, Lineas } from '@/components/graficas'
import { PageHeader } from '@/components/shared'
import { Picker } from '@/components/ui'
import { type semanas } from '@/data/captacion'
import { fmtDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

export function Cabecera({ title, text, actions }: { title: string; text?: ReactNode; actions?: ReactNode }) {
  return <><SubNav de="/trafico" inicio="Resumen" /><PageHeader title={title} text={text} actions={actions} /></>
}
export type Dias = '30' | '90'
export const antesDe = (d: Dias) => (d === '30' ? 'que el mes anterior' : 'que el trimestre anterior')
export const Periodo = ({ value, onChange }: { value: Dias; onChange: (d: Dias) => void }) => (
  <Picker className="h-10" label="Periodo" value={value} onChange={onChange} align="end" options={[{ value: '30', label: 'Último mes (30 días)' }, { value: '90', label: 'Último trimestre (90 días)' }]} />
)

const cent = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** Con céntimos: en costes por lead importan. */
export const euro = (n: number | null) => (n === null || !Number.isFinite(n) ? '—' : `${cent.format(n)} €`)
export const entre = (a: number, b: number): number | null => (b ? a / b : null)

/** Cuánto ha cambiado frente al periodo anterior. Verde si es bueno y rojo si no: en un coste, lo bueno es bajar. */
export function Cambio({ now, prev, mejor = 'sube', dias, extra }: { now: number | null; prev: number | null; mejor?: 'sube' | 'baja' | 'igual'; dias: Dias; extra?: ReactNode }) {
  if (now === null || !prev) return <>{extra ?? 'Sin datos de antes'}</>
  const pct = Math.round(((now - prev) / prev) * 100), Icon = pct > 0 ? TrendingUp : pct < 0 ? TrendingDown : Minus
  const bien = mejor === 'igual' || !pct ? null : pct > 0 === (mejor === 'sube')
  return (
    <span className="tnum flex flex-wrap items-center gap-x-1.5">
      <span data-cambio={bien === null ? 'igual' : bien ? 'bien' : 'mal'} className={cn('inline-flex items-center gap-1 font-semibold', bien === null ? 'text-soft' : bien ? 'text-ok' : 'text-bad')}><Icon size={14} aria-hidden />{pct ? `${Math.abs(pct)} % ${pct > 0 ? 'más' : 'menos'}` : 'Igual'}</span>
      {antesDe(dias)}
    </span>
  )
}

export const useColores = () => { const { skin } = useHub(); return { organico: skin.colors.primary, pagado: skin.chart[2] } }
const Punto = ({ color }: { color: string }) => <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: color }} />

export interface Parte { label: string; value: number; color: string; /** Lo que se lee a la derecha. */ note: ReactNode; sub?: ReactNode }
/** Dona con su cifra en el centro y la leyenda al lado. */
export function Dona({ partes, centro, texto, titulo }: { partes: Parte[]; centro: string; texto: string; titulo: string }) {
  const total = partes.reduce((n, p) => n + p.value, 0), R = 42, L = 2 * Math.PI * R, hueco = partes.filter((p) => p.value).length > 1 ? 2.5 : 0
  let desde = 0
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4" data-dona>
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 100 100" role="img" aria-label={`${titulo}. ${partes.map((p) => `${p.label}: ${total ? Math.round((p.value / total) * 100) : 0} %`).join(', ')}`} className="size-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="var(--muted)" strokeWidth="12" />
          {total > 0 && partes.map((p) => {
            const largo = (p.value / total) * L, x = desde
            desde += largo
            return p.value ? <circle key={p.label} cx="50" cy="50" r={R} fill="none" stroke={p.color} strokeWidth="12" strokeDasharray={`${Math.max(0.5, largo - hueco)} ${L}`} strokeDashoffset={-x}><title>{`${p.label}: ${Math.round((p.value / total) * 100)} %`}</title></circle> : null
          })}
        </svg>
        <span className="pointer-events-none absolute inset-0 grid place-content-center text-center"><span className="tnum font-heading text-[22px] leading-tight font-semibold tracking-tight">{centro}</span><span className="text-xs text-muted-foreground">{texto}</span></span>
      </div>
      <ul className="min-w-44 flex-1 divide-y text-sm">
        {partes.map((p) => (
          <li key={p.label} className="flex items-center gap-2.5 py-2">
            <Punto color={p.color} />
            <span className="min-w-0 flex-1"><span className="block">{p.label}</span>{p.sub && <span className="tnum block text-[13px] text-muted-foreground">{p.sub}</span>}</span>
            <span className="tnum font-semibold">{p.note}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function LeyendaOrigen() {
  const c = useColores()
  return <LeyendaSeries series={[{ name: 'Orgánico', color: c.organico }, { name: 'Pagado', color: c.pagado }]} />
}
/** Leads por semana: lo que llega solo y lo que llega de los anuncios. */
export function GraficoSemanas({ data }: { data: ReturnType<typeof semanas> }) {
  const c = useColores()
  return <Lineas aria="Leads por semana." labels={data.map((d) => fmtDate(d.day).split(' ').slice(0, 2).join(' '))} titulos={data.map((d) => `Semana del ${fmtDate(d.day)}`)} series={[{ name: 'Orgánico', color: c.organico, data: data.map((d) => d.organico) }, { name: 'Pagado', color: c.pagado, data: data.map((d) => d.pagado) }]} />
}
