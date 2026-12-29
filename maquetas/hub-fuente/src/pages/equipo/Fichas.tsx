import { type ReactNode, useState } from 'react'
import { useNavigate } from 'react-router'
import { Badge, Dialog } from '@/components/ui'
import { NOW, TODAY, toDay } from '@/data/build'
import { masDias } from '@/data/facturacion'
import { daysFromToday, fmtDate, plural } from '@/lib/format'
import { hora, shiftOn } from '@/lib/horarios'
import { team } from '@/lib/selectors'
import { useHub } from '@/state/hub'

function Ficha({ label, value, note, onClick }: { label: string; value: ReactNode; note: ReactNode; onClick?: () => void }) {
  const inside = <><span className="block text-[13px] text-muted-foreground">{label}</span><span className="tnum mt-0.5 block font-heading text-[26px] leading-tight font-semibold tracking-tight">{value}</span><span className="mt-1 block text-[13px] text-muted-foreground">{note}</span></>
  const c = 'block w-full rounded-xl border bg-card px-4 py-3.5 text-left shadow-card'
  return onClick ? <button type="button" onClick={onClick} className={`${c} transition-colors hover:border-ring`}>{inside}</button> : <div className={c}>{inside}</div>
}

/** Ocho cifras del equipo. Las que tienen más detalle se pueden pulsar. */
export function Fichas() {
  const { ds } = useHub()
  const go = useNavigate()
  const [open, setOpen] = useState(false)
  const people = team(ds), hoy = toDay(TODAY), now = NOW.getHours() + NOW.getMinutes() / 60
  const working = people.filter((p) => shiftOn(ds, p.id, hoy)?.some(([a, b]) => hora(a) <= now && now < hora(b)))
  const today = people.filter((p) => shiftOn(ds, p.id, hoy))
  const away = people.filter((p) => p.availability !== 'disponible')
  const soon = ds.absences.filter((a) => a.kind === 'vacaciones' && a.from > hoy && a.from <= masDias(hoy, 45)).sort((a, b) => a.from.localeCompare(b.from))
  const name = (id: string) => people.find((p) => p.id === id)!.name.split(' ')[0]
  const years = people.reduce((n, p) => n - daysFromToday(ds.hr.since[p.id]) / 365, 0) / people.length
  const left = ds.hr.left.filter((x) => daysFromToday(x.date) > -365)
  // Quienes se han ido en 12 meses, sobre la plantilla media de ese tiempo.
  const rot = Math.round((left.length / (people.length + left.length / 2)) * 100)
  const o = ds.hr.openings
  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Ficha label="Equipo" value={plural(people.length, 'persona')} note="Sin contar al asistente" />
        <Ficha label="Trabajando ahora" value={working.length} note={today.length ? `${today.length} trabajan hoy` : 'Hoy no se trabaja'} onClick={() => go('/equipo/horarios')} />
        <Ficha label="Ausencias" value={away.length} note={away[0] ? `${name(away[0].id)}. ${away[0].availabilityNote}` : 'Hoy no falta nadie'} onClick={() => go('/equipo/vacaciones')} />
        <Ficha label="Próximas vacaciones" value={soon.length} note={soon[0] ? `${name(soon[0].personId)}, desde el ${fmtDate(soon[0].from)}` : 'Ninguna en 45 días'} onClick={() => go('/equipo/vacaciones')} />
        <Ficha label={o.length === 1 ? 'Vacante abierta' : 'Vacantes abiertas'} value={o.length} note={o[0]?.title ?? 'Equipo completo'} onClick={o.length ? () => setOpen(true) : undefined} />
        <Ficha label="Candidaturas" value={ds.hr.candidates.length} note={`${ds.hr.candidates.filter((c) => c.step === 'Recibida').length} sin leer`} onClick={() => setOpen(true)} />
        <Ficha label="Rotación anual" value={`${rot} %`} note={left.length ? `${plural(left.length, 'salida')} en 12 meses` : 'Nadie se ha ido'} />
        <Ficha label="Antigüedad media" value={`${years.toLocaleString('es-ES', { maximumFractionDigits: 1 })} años`} note={`Última incorporación: ${name([...people].sort((a, b) => ds.hr.since[b.id].localeCompare(ds.hr.since[a.id]))[0].id)}`} />
      </div>
      <Dialog open={open} onOpenChange={setOpen} title={o[0]?.title ?? 'Candidaturas'} text={o[0] ? `${o[0].about} Abierta desde el ${fmtDate(o[0].since)}.` : undefined}>
        <ul className="divide-y border-t">
          {ds.hr.candidates.map((c) => <li key={c.id} className="flex items-center gap-3 py-3 text-sm"><span className="min-w-0 flex-1"><span className="block font-medium">{c.name}</span><span className="block text-[13px] text-muted-foreground">{c.note} Llegó el {fmtDate(c.date)}.</span></span><Badge tone={c.step === 'Prueba' ? 'primary' : c.step === 'Entrevista' ? 'info' : 'neutral'}>{c.step}</Badge></li>)}
        </ul>
        <p className="mt-3 text-[13px] text-muted-foreground">Personas inventadas.</p>
      </Dialog>
    </>
  )
}
