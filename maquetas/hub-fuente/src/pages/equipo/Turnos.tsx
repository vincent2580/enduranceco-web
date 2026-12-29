import { Palmtree } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar } from '@/components/shared'
import { Card } from '@/components/ui'
import { esFestivo, NOW, TODAY, toDay } from '@/data/build'
import type { Person } from '@/data/types'
import { WEEKDAYS } from '@/lib/constants'
import { fmtDate, fmtHours, plural } from '@/lib/format'
import { absenceOn, hora, horas, KIND, semanas, shiftOn } from '@/lib/horarios'
import { team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

const DESDE = 8, HASTA = 20, N = HASTA - DESDE
const pos = (h: number) => `${((h - DESDE) / N) * 100}%`

function Quien({ p, onEdit }: { p: Person; onEdit: (id: string) => void }) {
  return (
    <button type="button" onClick={() => onEdit(p.id)} title={`Cambiar el horario de ${p.name}`} className="flex min-w-0 items-center gap-2.5 rounded-lg text-left text-sm hover:text-primary">
      <Avatar person={p} size={28} /><span className="min-w-0"><span className="block truncate font-medium">{p.name}</span><span className="block truncate text-[13px] text-muted-foreground max-sm:hidden">{p.role}</span></span>
    </button>
  )
}
/** Un día por horas: una fila por persona y, abajo, cuántas hay a cada hora. */
export function DiaHoras({ date, onEdit }: { date: Date; onEdit: (id: string) => void }) {
  const { ds } = useHub()
  const d = toDay(date), hoy = d === toDay(TODAY), now = NOW.getHours() + NOW.getMinutes() / 60
  const people = team(ds)
  const free = [0, 6].includes(date.getDay()) || esFestivo(d)
  const at = (h: number) => people.filter((p) => shiftOn(ds, p.id, d)?.some(([a, b]) => hora(a) < h + 1 && hora(b) > h)).length
  const hs = Array.from({ length: N }, (_, i) => DESDE + i)
  const cols = 'grid grid-cols-[8.5rem_minmax(34rem,1fr)] items-center gap-3 sm:grid-cols-[13rem_minmax(34rem,1fr)]'
  return (
    <Card className="overflow-x-auto p-4 sm:p-5">
      {free ? <p className="py-10 text-center text-sm text-muted-foreground">{esFestivo(d) ? 'Es festivo.' : 'Es fin de semana.'} No trabaja nadie.</p> : (
        <div className="min-w-fit">
          <div className={cn(cols, 'pb-2 text-xs text-muted-foreground')}><span /><span className="tnum relative h-4">{hs.map((h) => <span key={h} className="absolute -translate-x-1/2 first:translate-x-0" style={{ left: pos(h) }}>{h}:00</span>)}</span></div>
          <ul>
            {people.map((p) => {
              const s = shiftOn(ds, p.id, d), a = absenceOn(ds, p.id, d)
              return (
                <li key={p.id} className={cn(cols, 'border-t py-2.5')}>
                  <Quien p={p} onEdit={onEdit} />
                  <div className="relative h-9 rounded-lg bg-muted/60">
                    {hs.slice(1).map((h) => <span key={h} aria-hidden className="absolute inset-y-0 w-px bg-card" style={{ left: pos(h) }} />)}
                    {s?.map(([x, y]) => <span key={x} className="tnum absolute inset-y-0.5 flex items-center justify-center overflow-hidden rounded-md bg-primary px-2 text-xs font-medium whitespace-nowrap text-primary-foreground" style={{ left: pos(hora(x)), width: `calc(${((hora(y) - hora(x)) / N) * 100}% - 2px)` }}>{x}–{y}</span>)}
                    {!s && <span className={cn('absolute inset-0 flex items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium', a ? KIND[a.kind].tone : 'text-muted-foreground')}>{a?.kind === 'vacaciones' && <Palmtree size={14} aria-hidden />}{a ? `${KIND[a.kind].label}, hasta el ${fmtDate(a.to)}` : 'No trabaja este día'}</span>}
                    {hoy && now > DESDE && now < HASTA && <span aria-hidden className="absolute -inset-y-1 w-0.5 rounded-full bg-bad" style={{ left: pos(now) }} />}
                  </div>
                </li>
              )
            })}
          </ul>
          <div className={cn(cols, 'border-t pt-3')}>
            <span className="text-[13px] text-muted-foreground">Personas a cada hora</span>
            <span className="tnum grid text-center text-sm font-semibold" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>{hs.map((h) => <span key={h} title={`De ${h}:00 a ${h + 1}:00`} className={cn('mx-0.5 rounded-md py-1', at(h) ? 'bg-primary-soft text-primary' : 'text-muted-foreground')}>{at(h)}</span>)}</span>
          </div>
        </div>
      )}
    </Card>
  )
}

/** La semana de cada persona. Al pulsar una fila se cambia su horario. */
export function SemanaTurnos({ monday, onEdit }: { monday: Date; onEdit: (id: string) => void }) {
  const { ds } = useHub()
  const days = [0, 1, 2, 3, 4].map((i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))
  return (
    <Card className="overflow-x-auto">
      <table className="tnum w-full min-w-[52rem] text-sm [&_td]:border-t [&_td]:px-3 [&_td]:py-2.5 [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-[13px] [&_th]:font-medium">
        <thead className="bg-muted/60 text-soft"><tr><th>Persona</th>{days.map((d, i) => <th key={i} className={toDay(d) === toDay(TODAY) ? 'text-primary' : undefined}>{WEEKDAYS[i]} {d.getDate()}</th>)}<th className="!text-right">Horas</th></tr></thead>
        <tbody>
          {team(ds).map((p) => (
            <tr key={p.id}>
              <td><Quien p={p} onEdit={onEdit} /></td>
              {days.map((d) => { const k = toDay(d), s = shiftOn(ds, p.id, k), a = absenceOn(ds, p.id, k); return <td key={k}>{s ? s.map(([x, y]) => <span key={x} className="block whitespace-nowrap">{x}–{y}</span>) : <span className={cn('inline-block rounded-md text-[13px]', a ? cn('px-2 py-0.5 font-medium', KIND[a.kind].tone) : 'text-muted-foreground')}>{a ? KIND[a.kind].label : esFestivo(k) ? 'Festivo' : 'Libre'}</span>}</td> })}
              <td className="text-right font-semibold">{fmtHours(days.reduce((n, d) => n + horas(shiftOn(ds, p.id, toDay(d))), 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

export function Mes({ y, m, day }: { y: number; m: number; day: (d: Date, inMonth: boolean) => ReactNode }) {
  const hoy = toDay(TODAY)
  return (
    <Card className="overflow-x-auto">
      <div className="min-w-[44rem]">
        <div className="grid grid-cols-7 bg-muted/60 text-[13px] font-medium text-soft">{[...WEEKDAYS, 'Sábado', 'Domingo'].map((w) => <span key={w} className="px-3 py-2.5">{w}</span>)}</div>
        {semanas(y, m).map((w) => (
          <div key={toDay(w[0])} className="grid grid-cols-7 border-t">
            {w.map((d) => { const k = toDay(d), inM = d.getMonth() === m; return (
              <div key={k} data-dia={k} className={cn('relative min-h-24 min-w-0 border-l pt-1.5 pb-2 first:border-l-0', (!inM || [0, 6].includes(d.getDay()) || esFestivo(k)) && 'bg-muted/40')}>
                <span className={cn('tnum ml-2 inline-grid size-6 place-items-center rounded-full text-[13px]', k === hoy ? 'bg-primary font-semibold text-primary-foreground' : inM ? 'text-soft' : 'text-muted-foreground opacity-60')}>{d.getDate()}</span>
                {day(d, inM)}
              </div>
            ) })}
          </div>
        ))}
      </div>
    </Card>
  )
}
/** El mes: quién trabaja cada día. Al pulsar un día se abre por horas. */
export function MesTurnos({ y, m, onDay }: { y: number; m: number; onDay: (d: Date) => void }) {
  const { ds } = useHub()
  return (
    <Mes y={y} m={m} day={(d, inM) => {
      const k = toDay(d), on = team(ds).filter((p) => shiftOn(ds, p.id, k)), out = team(ds).filter((p) => absenceOn(ds, p.id, k))
      if (!inM) return null
      if (!on.length) return esFestivo(k) ? <span className="mt-1 block px-3 text-[13px] text-muted-foreground">Festivo</span> : null
      return (
        <button type="button" onClick={() => onDay(d)} aria-label={`${plural(on.length, 'persona trabaja', 'personas trabajan')} el ${fmtDate(k)}. Ver por horas`} className="absolute inset-0 px-2 pt-9 text-left -outline-offset-2 hover:bg-primary-soft/40">
          <span className="flex flex-wrap gap-0.5">{on.map((p) => <Avatar key={p.id} person={p} size={22} />)}</span>
          {out.length > 0 && <span className="mt-1.5 flex items-center gap-1 truncate text-xs text-muted-foreground"><Palmtree size={12} className="shrink-0" aria-hidden />{out.map((p) => p.name.split(' ')[0]).join(', ')}</span>}
        </button>
      )
    }} />
  )
}
