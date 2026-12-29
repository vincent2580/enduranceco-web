import { ArrowLeft } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Responsables } from '@/components/responsables'
import { ServicioChip } from '@/components/servicio'
import { AvatarStack, EmptyState, HealthBadge, PageHeader, ProjectStatusBadge } from '@/components/shared'
import { Button, Card, Progress, Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { fmtDay, fmtMoney } from '@/lib/format'
import { orgOf, ownersOf, projectOf, projectTasks } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Ficha } from './Cliente'
import { FacturasDe } from './facturacion/FacturasDe'
import { Empieza } from './proyecto/Empieza'
import { Historial } from './proyecto/Historial'
import { SlackTab } from './proyecto/SlackTab'
import { Tareas } from './proyecto/Tareas'

const TABS = ['empieza', 'cliente', 'tareas', 'facturas', 'slack', 'historial'] as const

/** Un cliente y su proyecto en la misma pantalla: lo básico siempre a la vista y pestañas (en la dirección: ?pestana=cliente). */
export default function Proyecto() {
  const { id } = useParams()
  const { ds, modules, skin, actions } = useHub()
  const [params, setParams] = useSearchParams()
  const p = projectOf(ds, id)
  if (!p) {
    return (
      <>
        <PageHeader title="Este proyecto no está aquí" />
        <EmptyState title={`${skin.company} no tiene ningún proyecto con esta dirección`} text="Puede ser de otra empresa de la demo. Cada una tiene los suyos." action={<Button asChild><Link to="/proyectos">Ver los proyectos</Link></Button>} />
      </>
    )
  }
  const org = orgOf(ds, p.orgId)
  const hermanos = org ? ds.projects.filter((x) => x.orgId === org.id) : []
  const tabs = TABS.filter((t) => (t !== 'slack' || modules.slack) && (t !== 'cliente' || org) && (t !== 'facturas' || (org && modules.facturacion)))
  const tab = tabs.find((t) => t === params.get('pestana')) ?? 'empieza'
  const contratado = ds.contracts.filter((c) => c.projectId === p.id).reduce((n, c) => n + c.ceiling, 0)
  const open = projectTasks(ds, p.id).filter((t) => t.status !== 'done').length
  return (
    <>
      <Link to="/proyectos" className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary hover:underline"><ArrowLeft size={14} aria-hidden />Clientes y proyectos</Link>
      <PageHeader title={org?.name ?? p.name} text={org ? <><strong className="font-semibold text-foreground">{p.name}.</strong> {p.summary}</> : p.summary} actions={<><ServicioChip id={p.service} /><HealthBadge health={p.health} /><ProjectStatusBadge status={p.status} /></>} />
      {hermanos.length > 1 && (
        <div role="group" aria-label={`Proyectos de ${org!.name}`} className="mb-4 flex flex-wrap gap-2">
          {hermanos.map((x) => <Link key={x.id} to={`/proyectos/${x.id}`} aria-current={x.id === p.id ? 'page' : undefined} className={cn('inline-flex h-9 items-center rounded-full border px-3.5 text-sm', x.id === p.id ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-input text-soft hover:bg-card')}>{x.name}</Link>)}
        </div>
      )}
      <Card className="mb-4">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 text-sm lg:grid-cols-[1.2fr_1fr_1.5fr_1.1fr_auto] [&_dt]:mb-1 [&_dt]:text-[13px] [&_dt]:text-muted-foreground">
          <div className="min-w-0"><dt>Contratado</dt><dd className="tnum font-medium">{contratado ? fmtMoney(contratado) : 'Trabajo propio'}</dd></div>
          <div className="min-w-0"><dt>Responsable</dt><dd className="font-medium"><Responsables ids={ownersOf(p)} de={p.name} align="start" className="-my-1.5 -ml-1.5" onChange={(ids) => actions.assign([['project', p.id], ...(org ? [['org', org.id] as ['org', string]] : [])], ids)} /></dd></div>
          <div className="min-w-0"><dt>Próximo hito</dt><dd className="font-medium">{p.nextMilestone.title}<span className="font-normal text-muted-foreground">, {fmtDay(p.nextMilestone.date)}</span></dd></div>
          <div className="min-w-0"><dt>Avance</dt><dd className="flex items-center gap-2.5 font-medium"><Progress value={p.progress} label="Avance" className="flex-1" /><span className="tnum">{p.progress} %</span></dd></div>
          <div className="max-lg:col-span-2"><dt>Equipo</dt><dd><AvatarStack ids={p.memberIds} /></dd></div>
        </dl>
      </Card>
      <Tabs value={tab} onValueChange={(t) => setParams(t === 'empieza' ? {} : { pestana: t }, { replace: true })}>
        <TabsList aria-label="Partes del proyecto">
          <Tab value="empieza">Proyecto</Tab>
          {org && <Tab value="cliente">Cliente</Tab>}
          <Tab value="tareas">Tareas <span className="tnum font-normal text-muted-foreground">{open}</span></Tab>
          {org && modules.facturacion && <Tab value="facturas">Facturas</Tab>}
          {modules.slack && <Tab value="slack">Slack</Tab>}
          <Tab value="historial">Historial</Tab>
        </TabsList>
        <TabPanel value="empieza"><Empieza p={p} /></TabPanel>
        <TabPanel value="tareas"><Tareas p={p} /></TabPanel>
        <TabPanel value="slack"><SlackTab p={p} /></TabPanel>
        {org && <TabPanel value="cliente"><Ficha key={org.id} org={org} dentro /></TabPanel>}
        {org && <TabPanel value="facturas"><FacturasDe orgId={org.id} /></TabPanel>}
        <TabPanel value="historial"><Historial p={p} /></TabPanel>
      </Tabs>
    </>
  )
}
