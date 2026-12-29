import { ArrowRight, CalendarClock, ClipboardCheck, UserPlus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardHeader, Picker } from '@/components/ui'
import { add, type NetId, netOf, NETS, SERIES, sumRows, type Totals } from '@/data/trafico'
import { useNavigate } from 'react-router'
import { fmtDate, fmtDay, plural } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'
import { Cabecera } from './piezas'
import { fmtNum, fmtPct, KEYS, Net, NetList, type View } from './util'

type Period = '7' | '30' | '90'
const PERIODS: { value: Period; label: string }[] = [
  { value: '7', label: 'Últimos 7 días' },
  { value: '30', label: 'Últimos 30 días' },
  { value: '90', label: 'Últimos 90 días' },
]

function Pendiente({ icon, title, text, onClick }: { icon: ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-5 py-3.5 text-left -outline-offset-2 transition-colors hover:bg-muted/60">
        <span className="shrink-0 text-primary">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{title}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{text}</span>
        </span>
        <ArrowRight size={15} className="shrink-0 text-muted-foreground" aria-hidden />
      </button>
    </li>
  )
}

/** Lo orgánico, red por red. */
export function Redes() {
  const t = useTrafico()
  const nav = useNavigate()
  const go = (v: View) => nav(`/trafico/contenido?vista=${v}`), open = (id: string) => nav(`/trafico/contenido?vista=piezas&pieza=${id}`)
  const { skin } = useHub()
  const [period, setPeriod] = useState<Period>('30')
  const [net, setNet] = useState<NetId | 'todas'>('todas')
  const days = Number(period)
  const now = SERIES.slice(-days)
  const prev = SERIES.slice(-days * 2, -days)
  /** Contactos creados en la demo: cada uno cuenta como una visita y una descarga de hoy. */
  const extra = (id: NetId): Totals => t.added.filter((l) => l.net === id).reduce((x, l) => add(x, { reach: 0, visits: 1, leads: 1, consent: l.consent ? 1 : 0 }), { reach: 0, visits: 0, leads: 0, consent: 0 })
  const rows = NETS.map((n) => ({ ...n, total: add(sumRows(now, n.id), extra(n.id)) })).sort((a, b) => b.total.leads - a.total.leads || b.total.visits - a.total.visits)
  const total = rows.reduce((x, r) => add(x, r.total), { reach: 0, visits: 0, leads: 0, consent: 0 })
  const before = sumRows(prev, 'todas')

  const step = days === 90 ? 7 : 1
  const used = days === 90 ? SERIES.slice(-91) : now
  const chart = Array.from({ length: used.length / step }, (_, i) => {
    const part = used.slice(i * step, (i + 1) * step)
    const last = (i + 1) * step === used.length
    return { day: part[0].day, visits: sumRows(part, net).visits + (last ? t.added.filter((l) => net === 'todas' || l.net === net).length : 0) }
  })
  const top = rows[0]
  const reachTop = [...rows].sort((a, b) => b.total.reach - a.total.reach)[0]
  const published = t.pieces.filter((p) => p.stats).sort((a, b) => b.stats!.leads - a.stats!.leads)
  const review = t.pieces.filter((p) => p.status === 'revision')
  const next = t.pieces.filter((p) => p.status === 'programada' && p.date).sort((a, b) => a.date!.localeCompare(b.date!))[0]
  const fresh = t.leads.filter((l) => l.status === 'nuevo' && l.consent && !l.manual)

  return (
    <>
    <Cabecera title="Redes sociales" text="Lo que llega sin pagar: a cuánta gente alcanza cada red y cuántas descargas del ebook trae." />
    <div className="grid grid-cols-1 gap-5">
      <Card>
        <CardHeader title={`${top.name} es la red que más contactos trae`} text={top.id === reachTop.id ? 'También es la que tiene más alcance.' : `${reachTop.name} llega a más gente, pero trae ${plural(reachTop.total.leads, 'descarga')} frente a ${top.total.leads}.`} action={<Picker label="Periodo" value={period} onChange={setPeriod} options={PERIODS} align="end" />} />
        <ol className="grid grid-cols-2 border-t lg:grid-cols-4 lg:divide-x">
          {KEYS.map(({ key, label }, i) => {
            const change = before[key] ? Math.round(((total[key] - before[key]) / before[key]) * 100) : 0
            return (
              <li key={key} className={cn('px-5 py-4', i > 1 && 'max-lg:border-t', i % 2 === 1 && 'max-lg:border-l')}>
                <p className="text-[13px] text-muted-foreground">{label}</p>
                <p className="tnum font-heading text-2xl font-semibold tracking-tight">{fmtNum(total[key])}</p>
                <p className="tnum text-[13px] text-muted-foreground"><span className={cn('font-semibold', change > 0 ? 'text-ok' : change < 0 ? 'text-bad' : 'text-soft')}>{change >= 0 ? '+' : '−'}{Math.abs(change)} %</span> que antes{i > 0 && <span className="block">{fmtPct(total[key], total[KEYS[i - 1].key])} del paso anterior</span>}</p>
              </li>
            )
          })}
        </ol>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <Card>
          <CardHeader
            title="Visitas a la web desde las redes" text={`${net === 'todas' ? 'Todas las redes' : netOf(net).name}, ${step === 7 ? 'por semana' : 'por día'}`}
            action={<Picker label="Red" value={net} onChange={setNet} align="end" options={[{ value: 'todas', label: 'Todas' }, ...NETS.map((n) => ({ value: n.id, label: n.name }))]} />}
          />
          <div className="h-60 px-2 pb-3" role="img" aria-label={`Visitas ${step === 7 ? 'por semana' : 'por día'}. ${chart.map((c) => `${fmtDate(c.day)}: ${c.visits}`).join('. ')}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} barCategoryGap="22%" accessibilityLayer={false}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tickFormatter={(v: string) => fmtDate(v)} tickLine={false} axisLine={{ stroke: 'var(--input)' }} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} minTickGap={28} />
                <YAxis width={40} allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <Tooltip isAnimationActive={false} cursor={{ fill: 'var(--muted)' }} content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as { day: string; visits: number } | undefined
                  return active && row ? <div className="rounded-lg border bg-card px-3 py-2 text-[13px] shadow-lg"><p className="font-medium">{step === 7 ? 'Semana del ' : ''}{fmtDate(row.day)}</p><p className="tnum text-soft">{plural(row.visits, 'visita')}</p></div> : null
                }} />
                <Bar dataKey="visits" fill={skin.chart[1]} radius={[3, 3, 0, 0]} maxBarSize={36} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Os espera" />
          <ul className="divide-y border-t">
            <Pendiente icon={<ClipboardCheck size={18} aria-hidden />} title={review.length ? `${plural(review.length, 'pieza')} por aprobar` : 'Nada por aprobar'} text={review[0]?.title ?? 'Todo al día'} onClick={() => (review.length === 1 ? open(review[0].id) : go('piezas'))} />
            <Pendiente icon={<UserPlus size={18} aria-hidden />} title={fresh.length ? `${plural(fresh.length, 'contacto nuevo', 'contactos nuevos')} con permiso` : 'Ningún contacto sin atender'} text={fresh.map((l) => l.name).join(', ') || 'Todo al día'} onClick={() => go('formularios')} />
            <Pendiente icon={<CalendarClock size={18} aria-hidden />} title={next ? `Se publica ${fmtDay(next.date!)}, ${next.time}` : 'Nada programado'} text={next?.title ?? 'Aprueba una pieza y ponle fecha'} onClick={() => (next ? open(next.id) : go('calendario'))} />
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <Card className="overflow-hidden">
          <CardHeader title="Red por red" text="De más a menos descargas" />
          <div className="overflow-x-auto border-t">
            <table className="tnum w-full text-sm">
              <thead>
                <tr className="text-right text-[13px] text-muted-foreground">
                  <th scope="col" className="py-2.5 pr-2 pl-5 text-left font-medium">Red</th>
                  <th scope="col" className="px-2 py-2.5 sm:px-3 font-medium max-sm:hidden">Alcance</th>
                  <th scope="col" className="px-2 py-2.5 sm:px-3 font-medium">Visitas</th>
                  <th scope="col" className="px-2 py-2.5 sm:px-3 font-medium">Descargas</th>
                  <th scope="col" className="px-2 py-2.5 pr-5 sm:px-3 sm:pr-5 font-medium">Con permiso</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {rows.map((r) => (
                  <tr key={r.id} className="text-right">
                    <th scope="row" className="py-2.5 pr-2 pl-5 text-left font-medium"><span className="inline-flex items-center gap-2"><Net id={r.id} />{r.name}</span></th>
                    <td className="px-2 py-2.5 sm:px-3 max-sm:hidden">{fmtNum(r.total.reach)}</td>
                    <td className="px-2 py-2.5 sm:px-3">{fmtNum(r.total.visits)}</td>
                    <td className="px-2 py-2.5 sm:px-3 font-semibold">{fmtNum(r.total.leads)}</td>
                    <td className="px-2 py-2.5 pr-5 sm:px-3 sm:pr-5">{fmtNum(r.total.consent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader title="Lo que mejor ha funcionado" text="Por descargas, no por visualizaciones" />
          <ol className="divide-y border-t">
            {published.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => open(p.id)} className="w-full px-5 py-3 text-left -outline-offset-2 hover:bg-muted/60">
                  <span className="block text-sm font-medium">{p.title}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground"><span className="tnum font-medium text-foreground">{plural(p.stats!.leads, 'descarga')}</span><span className="tnum">{fmtNum(p.stats!.reach)} de alcance</span><NetList ids={p.nets} /></span>
                </button>
              </li>
            ))}
          </ol>
        </Card>
      </div>
      <p className="text-[13px] text-muted-foreground">Cifras inventadas. Con datos reales, cada red y cada pieza llevaría su propio enlace para saber de dónde viene la visita.</p>
    </div>
    </>
  )
}
