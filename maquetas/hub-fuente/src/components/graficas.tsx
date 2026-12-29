/** Las gráficas del Hub: líneas con puntos, embudo y barras con nombre. SVG propio, sin librerías. */
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface Serie { name: string; color: string; data: number[]; /** Cómo se lee cada valor al pasar el cursor. */ ver?: (i: number) => string }
export const LeyendaSeries = ({ series }: { series: Pick<Serie, 'name' | 'color'>[] }) => <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5 text-[13px] text-soft">{series.map((s) => <li key={s.name} className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm" style={{ background: s.color }} />{s.name}</li>)}</ul>

/** Pasos redondos para el eje: 1, 2, 2,5 o 5 por una potencia de diez. */
const pasoDe = (max: number) => { const p = 10 ** Math.floor(Math.log10(max / 4 || 1)); return [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x * 4 >= max) ?? max }
/** Una línea por serie. Al pasar el cursor, los valores de ese punto. */
export function Lineas({ series, labels, eje = String, titulos = labels, alto = 240, aria, extra, desde = 0 }: { series: Serie[]; labels: string[]; eje?: (v: number) => string; /** Encabezado del recuadro. */ titulos?: string[]; alto?: number; aria: string; extra?: (i: number) => ReactNode; /** Dónde empieza el eje. */ desde?: number }) {
  const caja = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(640), [on, setOn] = useState<number | null>(null)
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(Math.max(240, e.contentRect.width))); o.observe(caja.current!); return () => o.disconnect() }, [])
  const todo = series.flatMap((s) => s.data), paso = pasoDe(Math.max(1, ...todo.map((v) => v - desde))), pasos = Math.max(1, Math.ceil(Math.max(...todo.map((v) => v - desde), 1) / paso)), abajo = Math.min(0, Math.floor((Math.min(...todo) - desde) / paso))
  const L = 48, R = 16, T = 12, B = 26, n = labels.length
  const x = (i: number) => (n === 1 ? w / 2 : L + (i * (w - L - R)) / (n - 1)), y = (v: number) => T + (alto - T - B) * (1 - (v - desde - abajo * paso) / ((pasos - abajo) * paso))
  const cada = Math.ceil(n / Math.max(1, Math.floor((w - L) / 46)))
  return (
    <div ref={caja} data-chart="lineas" className="relative" style={{ height: alto }} role="img" aria-label={`${aria} ${series.map((s) => `${s.name}: ${s.data.map((v, i) => `${titulos[i]} ${s.ver?.(i) ?? eje(v)}`).join(', ')}`).join('. ')}.`} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setOn(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1))))) }} onPointerLeave={() => setOn(null)}>
      <svg width={w} height={alto} className="absolute inset-0 overflow-visible">
        {Array.from({ length: pasos - abajo + 1 }, (_, i) => desde + (i + abajo) * paso).map((v) => <g key={v}><line x1={L} x2={w - R} y1={y(v)} y2={y(v)} stroke="var(--border)" strokeOpacity={v === desde ? 1 : 0.55} /><text x={L - 10} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--muted-foreground)">{eje(v)}</text></g>)}
        {labels.map((l, i) => (n - 1 - i) % cada === 0 && <text key={i} x={x(i)} y={alto - 6} textAnchor={i === n - 1 && n > 1 ? 'end' : 'middle'} dx={i === n - 1 && n > 1 ? R - 2 : 0} fontSize="12" fill="var(--soft)">{l}</text>)}
        {on !== null && <line x1={x(on)} x2={x(on)} y1={T} y2={alto - B} stroke="var(--input)" strokeDasharray="3 4" />}
        {series.map((s) => <g key={s.name}><polyline points={s.data.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />{s.data.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={on === i ? 5 : 3.75} fill={on === i ? s.color : 'var(--card)'} stroke={s.color} strokeWidth="2.25" />)}</g>)}
      </svg>
      {on !== null && <dl className="tnum pointer-events-none absolute z-10 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 rounded-lg border bg-card px-3 py-2 text-[13px] whitespace-nowrap shadow-lg" style={{ top: 0, ...(x(on) > w / 2 ? { right: w - x(on) + 12 } : { left: x(on) + 12 }) }}>
        <dt className="col-span-2 font-medium">{titulos[on]}</dt>
        {series.map((s) => <div key={s.name} className="contents"><dt className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-sm" style={{ background: s.color }} />{s.name}</dt><dd className="text-right font-semibold">{s.ver?.(on) ?? eje(s.data[on])}</dd></div>)}
        {extra?.(on)}
      </dl>}
    </div>
  )
}

/** De más a menos: cuántos quedan en cada paso y qué parte pasa del anterior. */
export function Embudo({ rows, titulo, delTotal }: { rows: { label: string; value: number; color?: string }[]; titulo: string; /** El porcentaje, sobre el primero: cuando un paso no sale del anterior. */ delTotal?: boolean }) {
  const max = Math.max(1, rows[0]?.value ?? 1)
  return (
    <ol data-embudo aria-label={titulo} className="grid gap-2 text-sm">
      {rows.map((r, i) => { const w = Math.max(9, (r.value / max) * 100); return (
        <li key={r.label} className="grid grid-cols-[6.75rem_minmax(0,1fr)_3rem] items-center gap-3">
          <span className="truncate">{r.label}</span>
          <span className="h-6 overflow-hidden rounded-full bg-muted"><span className={cn('tnum flex h-full items-center justify-end rounded-full pr-2.5 text-xs font-semibold text-white', !r.color && 'bg-primary')} style={{ width: `${w}%`, minWidth: '2.25rem', background: r.color ?? `color-mix(in oklab, var(--primary) ${100 - i * 9}%, var(--signal))` }}>{r.value}</span></span>
          <span className="tnum text-right text-[13px] text-muted-foreground">{i ? `${Math.round((r.value / Math.max(1, rows[delTotal ? 0 : i - 1].value)) * 100)} %` : ''}</span>
        </li>
      ) })}
    </ol>
  )
}
/** Nombre, barra e importe en una línea. */
export function Barras({ rows, ver = String }: { rows: { label: string; value: number; color?: string }[]; ver?: (v: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return <ul data-barras className="grid gap-2.5 text-sm">{rows.map((r) => <li key={r.label} className="grid grid-cols-[6.75rem_minmax(0,1fr)_auto] items-center gap-3"><span className="truncate">{r.label}</span><span aria-hidden className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(r.value / max) * 100}%`, background: r.color }} /></span><span className="tnum min-w-20 text-right font-medium">{ver(r.value)}</span></li>)}</ul>
}
