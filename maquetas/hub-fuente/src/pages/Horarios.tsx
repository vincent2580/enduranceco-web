import { ChevronLeft, ChevronRight, Palmtree, Plus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { NavLink } from 'react-router'
import { SubNav } from '@/components/layout/SubNav'
import { PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { TODAY } from '@/data/build'
import { cn } from '@/lib/utils'
import { capital } from '@/lib/format'
import { AusenciaDialog, TurnoDialog } from './equipo/Dialogos'
import { DiaHoras, MesTurnos, SemanaTurnos } from './equipo/Turnos'
import { Vacaciones } from './equipo/Vacaciones'

type Vista = 'dia' | 'semana' | 'mes'
const VISTAS: { id: Vista; label: string }[] = [{ id: 'dia', label: 'Día' }, { id: 'semana', label: 'Semana' }, { id: 'mes', label: 'Mes' }]
const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-ES', o)
const DIA = f({ weekday: 'long', day: 'numeric', month: 'long' }), MES = f({ month: 'long', year: 'numeric' }), CORTO = f({ day: 'numeric', month: 'short' })

const Seg = ({ children, label }: { children: ReactNode; label: string }) => <div role="group" aria-label={label} className="inline-flex rounded-lg bg-boton p-[3px]">{children}</div>
const seg = (on: boolean) => cn('inline-flex h-8 items-center rounded-md px-3.5 text-sm font-medium', on ? 'bg-card text-primary shadow-sm' : 'text-soft')

/** Quién trabaja y cuándo, por horas, por semana o en el mes. Arriba se cambia a las vacaciones. */
export default function Horarios({ vista }: { vista: 'horarios' | 'vacaciones' }) {
  const vac = vista === 'vacaciones'
  const [view, setView] = useState<Vista>('dia')
  const [ref, setRef] = useState(TODAY)
  const [turno, setTurno] = useState<string | null>(null)
  const [add, setAdd] = useState(false)
  const v: Vista = vac ? 'mes' : view
  const y = ref.getFullYear(), m = ref.getMonth(), d = ref.getDate()
  const lunes = new Date(y, m, d - ((ref.getDay() + 6) % 7)), viernes = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + 4)
  const move = (n: number) => setRef(v === 'dia' ? new Date(y, m, d + n) : v === 'semana' ? new Date(y, m, d + n * 7) : new Date(y, m + n, 1))
  const title = v === 'dia' ? capital(DIA.format(ref)) : v === 'semana' ? `${CORTO.format(lunes)} a ${CORTO.format(viernes)}` : capital(MES.format(ref).replace(' de ', ' '))
  const arrow = 'grid size-9 place-items-center rounded-lg text-soft hover:bg-boton-hover'
  return (
    <>
      <SubNav de="/equipo" inicio="Resumen" />
      <PageHeader title={vac ? 'Vacaciones' : 'Horarios'} text={vac ? 'Quién está fuera y hasta cuándo.' : 'Quién está disponible, a qué horas y qué días.'} actions={vac ? <Button onClick={() => setAdd(true)}><Plus size={16} aria-hidden />Añadir ausencia</Button> : undefined} />
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <Seg label="Qué ver">
          <NavLink to="/equipo/horarios" className={({ isActive }) => seg(isActive)}>Horarios</NavLink>
          <NavLink to="/equipo/vacaciones" className={({ isActive }) => cn(seg(isActive), 'gap-1.5')}><Palmtree size={15} aria-hidden />Vacaciones</NavLink>
        </Seg>
        {!vac && <Seg label="Vista">{VISTAS.map((x) => <button key={x.id} type="button" aria-pressed={view === x.id} onClick={() => setView(x.id)} className={seg(view === x.id)}>{x.label}</button>)}</Seg>}
        <div className="inline-flex h-[38px] items-center rounded-lg bg-boton">
          <button type="button" aria-label="Anterior" className={arrow} onClick={() => move(-1)}><ChevronLeft size={16} aria-hidden /></button>
          <span aria-live="polite" className="tnum min-w-44 text-center text-sm font-medium">{title}</span>
          <button type="button" aria-label="Siguiente" className={arrow} onClick={() => move(1)}><ChevronRight size={16} aria-hidden /></button>
        </div>
        {ref.getTime() !== TODAY.getTime() && <Button variant="ghost" size="sm" onClick={() => setRef(TODAY)}>Hoy</Button>}
      </div>
      {vac ? <Vacaciones y={y} m={m} /> : v === 'dia' ? <DiaHoras date={ref} onEdit={setTurno} /> : v === 'semana' ? <SemanaTurnos monday={lunes} onEdit={setTurno} /> : <MesTurnos y={y} m={m} onDay={(x) => { setRef(x); setView('dia') }} />}
      {turno && <TurnoDialog personId={turno} onClose={() => setTurno(null)} />}
      {add && <AusenciaDialog onClose={() => setAdd(false)} />}
    </>
  )
}
