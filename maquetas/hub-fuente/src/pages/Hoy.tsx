import { ArrowRight, Compass, Palmtree } from 'lucide-react'
import { Link } from 'react-router'
import { Lista } from '@/components/acciones/Lista'
import { PageHeader } from '@/components/shared'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { NOW, TODAY, toDay, WORKDAY } from '@/data/build'
import { capital, fmtLong, plural } from '@/lib/format'
import { asksFor, focusTasks, weekMeetings } from '@/lib/selectors'
import { agendaDe, isDueNow, useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { Agenda } from './hoy/Agenda'
import { EsperaDeMi } from './hoy/EsperaDeMi'
import { LineaDia } from './hoy/LineaDia'
import { Menciones } from './hoy/Menciones'
import { MisTres } from './hoy/MisTres'
import { Preparado } from './hoy/Preparado'
import { Pulso } from './hoy/Pulso'

const greeting = () => {
  const h = NOW.getHours()
  return h < 6 || h >= 21 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes'
}
const list = (parts: string[]) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}`)

export default function Hoy() {
  const { ds, me, isDirector, modules } = useHub()
  const focus = focusTasks(ds, me.id)
  const open = focus.filter((t) => t.status !== 'done')
  const asks = asksFor(ds, me.id)
  const { items } = useAcciones()
  const day = toDay(WORKDAY)
  const meetings = [...agendaDe(items, day, me.id), ...weekMeetings(ds, me.id).filter((m) => m.kind === 'foco' && toDay(new Date(m.start)) === day)].sort((a, b) => a.start.localeCompare(b.start))
  const extra = items.filter((i) => i.from === 'propia' && i.kind === 'tarea' && !i.done && i.who.includes(me.id) && (i.day === day || isDueNow(i)))
  const weekend = TODAY.getTime() !== WORKDAY.getTime()
  const away = me.availability === 'vacaciones'

  const summary = list([
    open.length ? plural(open.length, 'tarea') : 'ninguna tarea',
    asks.length ? plural(asks.length, 'petición', 'peticiones') : 'ninguna petición',
    meetings.length ? plural(meetings.length, 'reunión', 'reuniones') : 'ninguna reunión',
  ])
  return (
    <>
      <PageHeader
        eyebrow={weekend ? `${capital(fmtLong(TODAY.toISOString()))}. Se muestra el ${fmtLong(WORKDAY.toISOString())}.` : capital(fmtLong(TODAY.toISOString()))}
        title={`${greeting()}, ${me.name.split(' ')[0]}`}
        text={away ? undefined : `Tienes ${summary}.`}
      />

      {me.availability !== 'disponible' && (
        <p className="mb-5 flex items-center gap-2.5 rounded-xl bg-info-soft px-4 py-3 text-sm text-info">
          <Palmtree size={17} className="shrink-0" aria-hidden />
          <span><strong className="font-semibold">{away ? 'De vacaciones.' : 'Fuera parte del día.'}</strong> {me.availabilityNote}. El equipo lo ve en Equipo.</span>
        </p>
      )}

      {!away && meetings.length > 0 && <LineaDia items={meetings} />}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <MisTres tasks={focus} />
          {extra.length > 0 && <Card><CardHeader title="También para hoy" /><CardBody className="pb-2"><Lista rows={extra} empty="" /></CardBody></Card>}
          {isDirector && modules.direccion && ds.decisions.length > 0 && (
            <Link to="/direccion" className="group on-dark flex items-center gap-4 rounded-xl bg-sidebar px-5 py-4 text-sidebar-foreground">
              <Compass size={22} className="shrink-0 text-signal" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{plural(ds.decisions.length, 'decisión espera', 'decisiones esperan')} tu GO o NO</span>
                <span className="block truncate text-sm text-sidebar-muted">{ds.decisions[0].code}: {ds.decisions[0].question}</span>
              </span>
              <span className="hidden items-center gap-1.5 text-sm font-medium sm:flex">Abrir la Cabina</span>
              <ArrowRight size={17} className="shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          )}
          <EsperaDeMi asks={asks} />
          {modules.asistente && <Preparado />}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Agenda meetings={meetings} weekend={weekend} />
          {modules.trafico && <Pulso />}
          {modules.slack && <Menciones />}
        </div>
      </div>
    </>
  )
}
