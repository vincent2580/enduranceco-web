import { IA } from '@/nombre-asistente'
import { useState } from 'react'
import { EmptyState } from '@/components/shared'
import { Button, Card, CardHeader } from '@/components/ui'
import { plural } from '@/lib/format'
import { recentActivity } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { Actividad } from '../equipo/Actividad'
import { lastWorkday } from './util'

const SHOWN = 5

/** Lo que ha hecho el resto: a quien dirige no le salen sus propias acciones. */
export function Movido() {
  const { ds, me, isDirector } = useHub()
  const [all, setAll] = useState(false)
  const rows = recentActivity(ds, lastWorkday.days).filter((a) => !isDirector || a.actorId !== me.id)
  return (
    <Card>
      <CardHeader title={`Qué se movió ${lastWorkday.label}`} text={rows.length ? `${plural(rows.length, 'novedad', 'novedades')} del equipo y ${IA.del}` : undefined} />
      <div className="px-5 pb-4">
        {rows.length ? <Actividad events={all ? rows : rows.slice(0, SHOWN)} /> : <EmptyState title="Sin novedades" />}
        {rows.length > SHOWN && <Button variant="ghost" size="sm" className="mt-2 -ml-3" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver las ${rows.length}`}</Button>}
      </div>
    </Card>
  )
}
