import { useState } from 'react'
import { EmptyState, PageHeader } from '@/components/shared'
import { Button, Card, CardHeader, Picker } from '@/components/ui'
import type { ActivityKind } from '@/data/types'
import { ACTIVITY_LABEL } from '@/lib/constants'
import { team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { SubNav } from '@/components/layout/SubNav'
import { Actividad } from './equipo/Actividad'
import { Fichas } from './equipo/Fichas'
import { Persona, AsistenteCard } from './equipo/Persona'
import { Semana } from './equipo/Semana'

const SHOWN = 12

/** En qué está cada persona, qué ha pasado y cómo va la semana. Sin contar horas de nadie. */
export default function Equipo() {
  const { ds } = useHub()
  const [kind, setKind] = useState<ActivityKind | 'todo'>('todo')
  const [all, setAll] = useState(false)
  const events = ds.activity.filter((a) => kind === 'todo' || a.kind === kind)
  const count = (k: ActivityKind) => ds.activity.filter((a) => a.kind === k).length
  return (
    <>
      <SubNav de="/equipo" inicio="Resumen" />
      <PageHeader title="Equipo" text="Quién está, en qué trabaja y qué falta por cubrir." />
      <Fichas />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <ul className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
          {team(ds).map((p) => <li key={p.id} className="min-w-0"><Persona p={p} /></li>)}
          <li className={cn('min-w-0', team(ds).length % 2 === 0 && 'md:col-span-2')}><AsistenteCard /></li>
        </ul>
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Semana />
          <Card>
            <CardHeader
              title="Actividad"
              action={
                <Picker
                  label="Tipo de actividad" value={kind} align="end" className="h-8 text-[13px]"
                  onChange={(k) => { setKind(k); setAll(false) }}
                  options={[{ value: 'todo', label: 'Todo' }, ...(Object.keys(ACTIVITY_LABEL) as ActivityKind[]).map((k) => ({ value: k, label: ACTIVITY_LABEL[k], hint: String(count(k)) }))]}
                />
              }
            />
            <div className="px-5 pb-4">
              {events.length ? <Actividad events={all ? events : events.slice(0, SHOWN)} /> : <EmptyState title="Nada de este tipo" />}
              {events.length > SHOWN && <Button variant="ghost" size="sm" className="mt-2 -ml-3" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver las ${events.length}`}</Button>}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
