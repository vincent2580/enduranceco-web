import { useState } from 'react'
import { Link } from 'react-router'
import { Lista, Rapida } from '@/components/acciones/Lista'
import { PageHeader } from '@/components/shared'
import { Button, Card, CardBody, CardHeader, Picker } from '@/components/ui'
import { plural } from '@/lib/format'
import { team } from '@/lib/selectors'
import { isLate, useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'

/** Todo lo que hay que hacer: arriba lo que ya tiene hora, debajo el resto. */
export default function Tareas() {
  const { ds, me, modules } = useHub()
  const { items } = useAcciones()
  const [who, setWho] = useState(me.id)
  const [all, setAll] = useState(false)
  const mine = items.filter((i) => who === 'todos' || i.who.includes(who))
  const timed = mine.filter((i) => i.kind !== 'tarea' && i.kind !== 'reservado' && !i.private && !i.done && (i.from === 'propia' || !isLate(i)))
  const tasks = mine.filter((i) => i.kind === 'tarea' && !i.done)
  const done = mine.filter((i) => i.done && i.from === 'propia')
  return (
    <>
      <PageHeader title="Tareas y acciones" actions={
          <Picker label="De quién" value={who} onChange={setWho} options={[{ value: me.id, label: 'Mías' }, ...team(ds).filter((p) => p.id !== me.id).map((p) => ({ value: p.id, label: p.name })), { value: 'todos', label: 'De todos' }]} />
      } />
      <div className="grid grid-cols-1 gap-4">
        <Card data-visita="acciones">
          <CardHeader title="Próximas acciones" text={<>Lo que ya tiene hora. {modules.calendario && <Link to="/calendario" className="text-primary hover:underline">Ver el calendario</Link>}</>} />
          <CardBody className="pb-3">
            <Lista rows={all ? timed : timed.slice(0, 6)} empty="No hay ninguna a la vista." />
            {timed.length > 6 && <Button variant="ghost" size="sm" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver todas (${timed.length})`}</Button>}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={plural(tasks.length, 'tarea pendiente', 'tareas pendientes')} />
          <CardBody className="pb-3"><Rapida label="Añadir una tarea para hoy" /><div className="mt-2"><Lista rows={tasks} empty="No queda ninguna." /></div></CardBody>
        </Card>
        {done.length > 0 && <Card><CardHeader title={plural(done.length, 'hecha', 'hechas')} /><CardBody className="pb-3"><Lista rows={done} empty="" /></CardBody></Card>}
      </div>
    </>
  )
}
