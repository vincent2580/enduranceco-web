import { useState } from 'react'
import { Link } from 'react-router'
import { Button, Dialog, Input } from '@/components/ui'
import { TODAY, toDay } from '@/data/build'
import type { Absence, AbsenceKind, Shift } from '@/data/types'
import { WEEKDAYS } from '@/lib/constants'
import { fmtDate, plural } from '@/lib/format'
import { horas, KIND, laborables } from '@/lib/horarios'
import { ownersOf, personOf, realProjects, team } from '@/lib/selectors'
import { Campo, Select } from '@/pages/slack/campos'
import { useHub } from '@/state/hub'

/** Vacaciones, permiso o baja. Avisa de los proyectos que se quedan sin nadie. */
export function AusenciaDialog({ onClose }: { onClose: () => void }) {
  const { ds, me, actions } = useHub()
  const [personId, setPerson] = useState(me.id)
  const [kind, setKind] = useState<AbsenceKind>('vacaciones')
  const [from, setFrom] = useState(toDay(TODAY))
  const [to, setTo] = useState('')
  const ok = from && to && to >= from
  const solo = realProjects(ds).filter((p) => p.status !== 'terminado' && ownersOf(p).length === 1 && ownersOf(p)[0] === personId)
  const clash = ds.absences.find((a) => ok && a.personId === personId && a.from <= to && a.to >= from)
  const save = () => {
    const a: Absence = { id: `a-${Date.now().toString(36)}`, personId, kind, from, to }
    actions.apply(() => ({ absences: [...ds.absences, a] }), { text: `${KIND[kind].label}: ${personOf(ds, personId)!.name}`, detail: from === to ? fmtDate(from) : `Del ${fmtDate(from)} al ${fmtDate(to)}` })
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Añadir ausencia">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Persona"><Select value={personId} onChange={setPerson} options={team(ds).map((p) => ({ value: p.id, label: p.name }))} /></Campo>
        <Campo label="Tipo"><Select value={kind} onChange={setKind} options={(Object.keys(KIND) as AbsenceKind[]).map((k) => ({ value: k, label: KIND[k].label }))} /></Campo>
        <Campo label="Desde"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Campo>
        <Campo label="Hasta, incluido"><Input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></Campo>
      </div>
      {ok && <p className="mt-3 text-sm text-soft">{plural(laborables(from, to), 'día laborable', 'días laborables')}.</p>}
      {clash && <p className="mt-2 text-sm font-medium text-bad">Ya tiene una ausencia del {fmtDate(clash.from)} al {fmtDate(clash.to)}.</p>}
      {solo.length > 0 && <div className="mt-3 rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn"><p className="font-medium">Lleva {plural(solo.length, 'proyecto')} sin nadie más. Puedes añadir a otra persona:</p><ul className="mt-1">{solo.map((p) => <li key={p.id}><Link to={`/proyectos/${p.id}`} onClick={onClose} className="underline">{p.name}</Link></li>)}</ul></div>}
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!ok || !!clash} onClick={save}>Añadir</Button></div>
    </Dialog>
  )
}

/** Horario de una persona, de lunes a viernes: uno o dos tramos al día. */
export function TurnoDialog({ personId, onClose }: { personId: string; onClose: () => void }) {
  const { ds, actions } = useHub()
  const p = personOf(ds, personId)!
  const [week, setWeek] = useState<Shift[]>(() => ds.shifts[personId].map((s) => s?.map((t) => [...t] as [string, string]) ?? null))
  const put = (i: number, s: Shift) => setWeek(week.map((x, k) => (k === i ? s : x)))
  const ok = week.every((s) => !s || s.every(([a, b], k) => a && b && a < b && (k === 0 || s[k - 1][1] <= a)))
  const time = (i: number, k: number, e: 0 | 1) => <input type="time" aria-label={`${WEEKDAYS[i]}, ${k ? 'tarde' : 'mañana'}, ${e ? 'hasta' : 'desde'}`} value={week[i]![k][e]} onChange={(ev) => put(i, week[i]!.map((t, n) => (n === k ? ((e ? [t[0], ev.target.value] : [ev.target.value, t[1]]) as [string, string]) : t)))} className="tnum h-9 w-[5.6rem] rounded-lg border border-input bg-card px-1.5 text-sm" />
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Horario de ${p.name}`} text="Vale para todas las semanas." className="sm:w-[min(40rem,calc(100vw-2rem))]">
      <ul className="divide-y border-y">
        {week.map((s, i) => (
          <li key={WEEKDAYS[i]} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 text-sm">
            <label className="flex w-28 items-center gap-2.5"><input type="checkbox" checked={!!s} onChange={(e) => put(i, e.target.checked ? [['09:00', '14:00']] : null)} className="size-4.5 accent-primary" />{WEEKDAYS[i]}</label>
            {s ? <>{s.map((_, k) => <span key={k} className="inline-flex items-center gap-1">{time(i, k, 0)}–{time(i, k, 1)}</span>)}<Button size="sm" variant="ghost" onClick={() => put(i, s.length > 1 ? [s[0]] : [...s, ['15:00', '18:00']])}>{s.length > 1 ? 'Quitar tarde' : 'Añadir tarde'}</Button></> : <span className="text-muted-foreground">Libre</span>}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-end gap-2">
        <span className="tnum mr-auto text-sm text-soft">{ok ? `${week.reduce((n, s) => n + horas(s), 0).toLocaleString('es-ES')} horas a la semana` : 'Revisa las horas: no encajan.'}</span>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!ok} onClick={() => { actions.apply((o) => ({ shifts: { ...o.shifts, [personId]: week } }), { text: 'Horario cambiado', detail: p.name }); onClose() }}>Guardar</Button>
      </div>
    </Dialog>
  )
}
