import { Palmtree } from 'lucide-react'
import { Lista } from '@/components/acciones/Lista'
import { PageHeader } from '@/components/shared'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { NOW, TODAY, toDay, WORKDAY } from '@/data/build'
import { capital, fmtLong, plural } from '@/lib/format'
import { useOpcion } from '@/lib/opcion'
import { asksFor, focusTasks, todayMeetings } from '@/lib/selectors'
import { isDueNow, useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { Decidir } from './hoy/Decidir'
import { EsperaDeMi } from './hoy/EsperaDeMi'
import { Menciones } from './hoy/Menciones'
import { MisTres } from './hoy/MisTres'
import { Preparado } from './hoy/Preparado'
import { Pulso } from './hoy/Pulso'
import { TuDia } from './hoy/TuDia'

const greeting = () => {
  const h = NOW.getHours()
  return h < 6 || h >= 21 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes'
}
const list = (parts: string[]) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}`)

export default function Hoy() {
  const sitio = useOpcion('hoy', '1')
  const dia = useOpcion('dia', '1')
  const decidir = useOpcion('decidir', '1')
  const { ds, me, isDirector, modules } = useHub()
  const focus = focusTasks(ds, me.id)
  const open = focus.filter((t) => t.status !== 'done')
  const asks = asksFor(ds, me.id)
  const { items } = useAcciones()
  const day = toDay(WORKDAY)
  const meetings = todayMeetings(ds, me.id)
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
      {isDirector && modules.direccion && <Decidir contestar={decidir === '1'} />}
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

      <div className="hoy" data-sitio={away ? 'fuera' : sitio}>
        {!away && <div className="hoy-dia"><TuDia items={meetings} estilo={dia === '2' ? 'lista' : 'escala'} /></div>}
        <div className="hoy-hacer">
          <MisTres tasks={focus} />
          {extra.length > 0 && <Card><CardHeader title="También para hoy" /><CardBody className="pb-2"><Lista rows={extra} empty="" /></CardBody></Card>}
          <EsperaDeMi asks={asks} />
          {modules.asistente && <Preparado />}
        </div>
        <div className="hoy-llega">
          {modules.trafico && <Pulso />}
          {modules.slack && <Menciones />}
        </div>
      </div>
    </>
  )
}
