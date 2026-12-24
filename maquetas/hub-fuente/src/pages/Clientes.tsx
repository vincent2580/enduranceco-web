import { IA } from '@/nombre-asistente'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Avatar, PageHeader } from '@/components/shared'
import { Picker, Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { team } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { Organizaciones } from './clientes/Organizaciones'
import { Resumen } from './clientes/Resumen'
import { Tablero } from './clientes/Tablero'

export default function Clientes() {
  const { ds } = useHub()
  const [params, setParams] = useSearchParams()
  const [owner, setOwner] = useState('todos')
  const view = params.get('vista') === 'organizaciones' ? 'organizaciones' : 'oportunidades'
  const people = team(ds).map((p) => ({ value: p.id, label: p.name, icon: <Avatar person={p} size={22} /> }))
  return (
    <>
      <PageHeader title="Clientes" text={`Oportunidades, contratos y contactos. ${IA.El} propone cambios y tú los apruebas.`} />
      <Resumen />
      <Tabs value={view} onValueChange={(v) => setParams(v === 'oportunidades' ? {} : { vista: v }, { replace: true })}>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:border-b">
          <TabsList className="max-sm:w-full sm:border-b-0">
            <Tab value="oportunidades">Oportunidades por etapa</Tab>
            <Tab value="organizaciones">Organizaciones</Tab>
          </TabsList>
          <Picker label="Responsable" value={owner} onChange={setOwner} options={[{ value: 'todos', label: 'Todo el equipo' }, ...people]} align="end" className="sm:mb-2" />
        </div>
        <TabPanel value="oportunidades" className="pt-4"><Tablero ownerId={owner} /></TabPanel>
        <TabPanel value="organizaciones" className="pt-4"><Organizaciones ownerId={owner} /></TabPanel>
      </Tabs>
    </>
  )
}
