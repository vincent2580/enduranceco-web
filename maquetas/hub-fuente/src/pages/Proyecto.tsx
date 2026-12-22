import { ArrowLeft } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { AvatarStack, EmptyState, HealthBadge, OrgLink, PageHeader, PersonChip, ProjectStatusBadge } from '@/components/shared'
import { Button, Card, Progress, Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { fmtDay } from '@/lib/format'
import { projectOf, projectTasks } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { Cliente } from './proyecto/Cliente'
import { Empieza } from './proyecto/Empieza'
import { Historial } from './proyecto/Historial'
import { SlackTab } from './proyecto/SlackTab'
import { Tareas } from './proyecto/Tareas'

const TABS = ['empieza', 'tareas', 'slack', 'cliente', 'historial'] as const

/** Ficha de proyecto: lo básico siempre a la vista y cinco pestañas (en la dirección: ?pestana=tareas). */
export default function Proyecto() {
  const { id } = useParams()
  const { ds, modules, skin } = useHub()
  const [params, setParams] = useSearchParams()
  const p = projectOf(ds, id)
  const back = <Link to="/proyectos" className="inline-flex items-center gap-1 hover:text-foreground hover:underline"><ArrowLeft size={14} aria-hidden />Proyectos</Link>
  if (!p) {
    return (
      <>
        <PageHeader eyebrow={back} title="Este proyecto no está aquí" />
        <EmptyState title={`${skin.company} no tiene ningún proyecto con esta dirección`} text="Puede ser de otra empresa de la demo. Cada una tiene los suyos." action={<Button asChild><Link to="/proyectos">Ver los proyectos</Link></Button>} />
      </>
    )
  }
  const tabs = TABS.filter((t) => (t !== 'slack' || modules.slack) && (t !== 'cliente' || modules.clientes))
  const tab = tabs.find((t) => t === params.get('pestana')) ?? 'empieza'
  const open = projectTasks(ds, p.id).filter((t) => t.status !== 'done').length
  return (
    <>
      <PageHeader eyebrow={back} title={p.name} text={p.summary} actions={<><HealthBadge health={p.health} /><ProjectStatusBadge status={p.status} /></>} />
      <Card className="mb-4">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 text-sm lg:grid-cols-[1.2fr_1fr_1.5fr_1.1fr_auto] [&_dt]:mb-1 [&_dt]:text-[13px] [&_dt]:text-muted-foreground">
          <div className="min-w-0"><dt>Cliente</dt><dd className="font-medium">{p.orgId ? <OrgLink id={p.orgId} /> : 'Proyecto interno'}</dd></div>
          <div className="min-w-0"><dt>Responsable</dt><dd className="font-medium"><PersonChip id={p.ownerId} /></dd></div>
          <div className="min-w-0"><dt>Próximo hito</dt><dd className="font-medium">{p.nextMilestone.title}<span className="font-normal text-muted-foreground">, {fmtDay(p.nextMilestone.date)}</span></dd></div>
          <div className="min-w-0"><dt>Avance</dt><dd className="flex items-center gap-2.5 font-medium"><Progress value={p.progress} label="Avance" className="flex-1" /><span className="tnum">{p.progress} %</span></dd></div>
          <div className="max-lg:col-span-2"><dt>Equipo</dt><dd><AvatarStack ids={p.memberIds} /></dd></div>
        </dl>
      </Card>
      <Tabs value={tab} onValueChange={(t) => setParams(t === 'empieza' ? {} : { pestana: t }, { replace: true })}>
        <TabsList aria-label="Partes del proyecto">
          <Tab value="empieza">Empieza aquí</Tab>
          <Tab value="tareas">Tareas <span className="tnum font-normal text-muted-foreground">{open}</span></Tab>
          {modules.slack && <Tab value="slack">Slack</Tab>}
          {modules.clientes && <Tab value="cliente">Cliente</Tab>}
          <Tab value="historial">Historial</Tab>
        </TabsList>
        <TabPanel value="empieza"><Empieza p={p} /></TabPanel>
        <TabPanel value="tareas"><Tareas p={p} /></TabPanel>
        <TabPanel value="slack"><SlackTab p={p} /></TabPanel>
        <TabPanel value="cliente"><Cliente p={p} /></TabPanel>
        <TabPanel value="historial"><Historial p={p} /></TabPanel>
      </Tabs>
    </>
  )
}
