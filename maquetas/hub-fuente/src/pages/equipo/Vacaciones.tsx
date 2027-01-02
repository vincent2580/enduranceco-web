import { Trash2 } from 'lucide-react'
import { Avatar } from '@/components/shared'
import { Button, Card, CardHeader } from '@/components/ui'
import { esFestivo, say, TODAY, toDay } from '@/data/build'
import { masDias } from '@/data/facturacion'
import { fmtDate, plural } from '@/lib/format'
import { aDate, KIND, laborables } from '@/lib/horarios'
import { personOf, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Mes } from './Turnos'

/** Calendario de ausencias del mes y, al lado, quién está fuera, quién se va y los días que quedan. */
export function Vacaciones({ y, m }: { y: number; m: number }) {
  const { ds, actions } = useHub()
  const hoy = toDay(TODAY), year = String(TODAY.getFullYear())
  const next = ds.absences.filter((a) => a.to >= hoy).sort((a, b) => a.from.localeCompare(b.from))
  const used = (id: string) => ds.absences.filter((a) => a.personId === id && a.kind === 'vacaciones' && a.from.startsWith(year)).reduce((n, a) => n + laborables(a.from, a.to), 0)
  const remove = (id: string) => { const a = ds.absences.find((x) => x.id === id)!; actions.apply(() => ({ absences: ds.absences.filter((x) => x.id !== id) }), { text: 'Ausencia quitada', detail: `${personOf(ds, a.personId)!.name}, ${fmtDate(a.from)}` }) }
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
      <Mes y={y} m={m} day={(d) => {
        const k = toDay(d), mon = masDias(k, -((d.getDay() + 6) % 7)), sun = masDias(mon, 6)
        // Cada ausencia ocupa la misma línea toda la semana, para que se lea como una barra.
        const week = ds.absences.filter((a) => a.from <= sun && a.to >= mon).sort((a, b) => a.from.localeCompare(b.from))
        return (
          <div className="mt-1 grid gap-1">
            {esFestivo(k) && !week.length && <span className="px-3 text-[13px] text-muted-foreground">Festivo</span>}
            {week.map((a) => {
              if (a.from > k || a.to < k) return <span key={a.id} className="h-6" />
              const first = a.from === k || k === mon, p = personOf(ds, a.personId)!
              return <span key={a.id} title={`${p.name}: ${KIND[a.kind].label.toLowerCase()} hasta el ${fmtDate(a.to)}`} className={cn('flex h-6 items-center overflow-visible text-xs font-medium whitespace-nowrap', KIND[a.kind].tone, first ? 'relative z-10 ml-1 rounded-l-md pl-2' : '-ml-px', a.to === k || k === sun ? 'mr-1 rounded-r-md' : '')}>{first && <span className="relative">{p.name.split(' ')[0]}{a.to > k && aDate(a.from).getDay() !== 6 ? `, hasta el ${say(a.to)}` : ''}</span>}</span>
            })}
          </div>
        )
      }} />
      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-1">
        <Card>
          <CardHeader title="Fuera y próximas" />
          <ul className="divide-y border-t">
            {next.map((a) => { const p = personOf(ds, a.personId)!, now = a.from <= hoy; return (
              <li key={a.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                <Avatar person={p} size={28} />
                <span className="min-w-0 flex-1"><span className="block font-medium">{p.name}</span><span className={cn('block text-[13px]', now ? 'font-medium text-primary' : 'text-muted-foreground')}>{KIND[a.kind].label}{now ? `, hasta el ${say(a.to)}` : a.from === a.to ? `, el ${say(a.from)}` : `, del ${a.from.slice(0, 7) === a.to.slice(0, 7) ? Number(a.from.slice(8)) : say(a.from)} al ${say(a.to)}`}</span></span>
                <Button size="icon-sm" variant="ghost" aria-label={`Quitar la ausencia de ${p.name}`} title="Quitar" onClick={() => remove(a.id)}><Trash2 size={15} /></Button>
              </li>
            ) })}
            {!next.length && <li className="px-5 py-4 text-sm text-muted-foreground">No hay ninguna apuntada.</li>}
          </ul>
        </Card>
        <Card>
          <CardHeader title={`Días de vacaciones de ${year}`} />
          <ul className="divide-y border-t">
            {team(ds).map((p) => { const left = ds.hr.vacationDays - used(p.id); return <li key={p.id} className="flex items-center gap-3 px-5 py-2.5 text-sm"><Avatar person={p} size={24} /><span className="min-w-0 flex-1 truncate">{p.name}</span><span className="tnum text-[13px] text-soft">{left < 0 ? `${plural(-left, 'día')} de más` : `Quedan ${left} de ${ds.hr.vacationDays}`}</span></li> })}
          </ul>
        </Card>
      </div>
    </div>
  )
}
