import { ServicioChip } from '@/components/servicio'
import { Card, CardHeader } from '@/components/ui'
import { TODAY, toDay } from '@/data/build'
import type { Piece } from '@/data/trafico'
import { capital, fmtDate, fmtLong } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Trafico } from '@/state/trafico'
import { NetList, STATUS } from './util'

const monday = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - ((TODAY.getDay() + 6) % 7))
const DAYS = Array.from({ length: 21 }, (_, i) => toDay(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)))
const today = toDay(TODAY)

function Ficha({ p, open }: { p: Piece; open: (id: string) => void }) {
  return (
    <button type="button" onClick={() => open(p.id)} className={cn('block w-full rounded-lg border-l-4 px-2 py-1.5 text-left text-[13px] leading-snug transition-colors', p.status === 'publicada' ? 'border-l-ok bg-ok-soft' : p.status === 'programada' ? 'border-l-primary bg-primary-soft' : 'border-l-warn bg-warn-soft')}>
      <span className="tnum block text-xs text-soft">{p.time} · {STATUS[p.status].label}</span>
      <span className="block font-medium">{p.title}</span>
      <span className="mt-1.5 flex flex-wrap items-center gap-1"><ServicioChip id={p.offer ?? 'ebook'} /><NetList ids={p.nets} /></span>
    </button>
  )
}

/** Tres semanas: esta y las dos siguientes. */
export function Calendario({ t, open }: { t: Trafico; open: (id: string) => void }) {
  const on = (d: string) => t.pieces.filter((p) => p.date === d && (p.status === 'programada' || p.status === 'publicada' || p.status === 'revision')).sort((a, b) => a.time.localeCompare(b.time))
  const waiting = t.pieces.filter((p) => !p.date && p.status === 'revision')
  const withPieces = DAYS.filter((d) => on(d).length)
  return (
    <div className="grid grid-cols-1 gap-5">
      {waiting.length > 0 && (
        <Card>
          <CardHeader title="Montadas y sin fecha" text="Ábrelas para aprobarlas y elegir día" />
          <div className="grid gap-2 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-4">{waiting.map((p) => <Ficha key={p.id} p={p} open={open} />)}</div>
        </Card>
      )}
      <Card className="hidden overflow-hidden md:block">
        <div className="grid grid-cols-7 border-b">{['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <div key={d} className="px-2.5 py-2 text-[13px] font-medium text-muted-foreground">{d}</div>)}</div>
        <ol className="grid grid-cols-7 gap-px bg-border">
          {DAYS.map((d) => (
            <li key={d} className={cn('min-h-32 min-w-0 space-y-1.5 bg-card p-2', d < today && 'bg-muted')}>
              <time dateTime={d} className={cn('tnum inline-block text-[13px]', d === today ? 'rounded-full bg-primary px-2 font-semibold text-primary-foreground' : 'text-muted-foreground')}>{fmtDate(d)}</time>
              {on(d).map((p) => <Ficha key={p.id} p={p} open={open} />)}
            </li>
          ))}
        </ol>
      </Card>
      <ol className="grid gap-4 md:hidden">
        {withPieces.map((d) => (
          <li key={d}>
            <p className="mb-1.5 text-sm font-medium">{capital(fmtLong(d))}</p>
            <div className="grid gap-2">{on(d).map((p) => <Ficha key={p.id} p={p} open={open} />)}</div>
          </li>
        ))}
        {!withPieces.length && <li className="text-sm text-muted-foreground">Nada programado en las próximas semanas.</li>}
      </ol>
    </div>
  )
}
