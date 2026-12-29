import { ArrowRight, Ellipsis, Flag, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Responsables, useNombres } from '@/components/responsables'
import { type FiltroServicio, ServicioChip, Servicios } from '@/components/servicio'
import { HealthBadge, OrgLink, PageHeader } from '@/components/shared'
import { BarraTablero, type Col, FaseTablero, ListaTablero, useArrastre, useTablero } from '@/components/tablero'
import { ActionMenu, Button, Progress } from '@/components/ui'
import { SERVICIOS, servicio } from '@/data/servicios'
import type { Project, ProjectStatus } from '@/data/types'
import { HEALTH, PROJECT_STATUS } from '@/lib/constants'
import { daysFromToday, fmtDate, fmtMoney, plural } from '@/lib/format'
import { orgOf, ownersOf, personOf, projectDecisions, realProjects } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'
import { openDeals } from './clientes/extra-data'
import { Resumen } from './clientes/Resumen'
import { OfertaNueva } from './ofertas/Nueva'
import { HEALTH_ORDER } from './proyecto/util'

const FASES = (Object.keys(PROJECT_STATUS) as ProjectStatus[]).map((id) => ({ id, label: PROJECT_STATUS[id].label }))

/** Clientes ya convertidos y su trabajo, en una sola pantalla: cada tarjeta es un proyecto de un cliente. */
export default function Proyectos() {
  const { ds, me, actions } = useHub()
  const nombres = useNombres()
  const go = useNavigate()
  const [service, setService] = useState<FiltroServicio>(useSearchParams()[0].get('servicio') ?? 'todos')
  const [oferta, setOferta] = useState(false)
  useTrafico()
  const [phone, setPhone] = useState<ProjectStatus>('activo')
  const all = realProjects(ds)
  const clients = new Set(all.map((p) => p.orgId).filter(Boolean)).size
  const cliente = (p: Project) => orgOf(ds, p.orgId)?.name ?? 'Propio'
  const valor = (p: Project) => ds.contracts.filter((c) => c.projectId === p.id).reduce((n, c) => n + c.ceiling, 0)
  const move = (p: Project, s: ProjectStatus) => p.status !== s && actions.apply((o) => ({ patches: { ...o.patches, [`project:${p.id}`]: { ...o.patches[`project:${p.id}`], status: s, ...(s === 'terminado' ? { progress: 100 } : {}) } } }), { text: `Proyecto en «${PROJECT_STATUS[s].label}»`, detail: `${p.name}, ${cliente(p)}` }, { kind: 'cliente', text: `Pasó «${p.name}» a ${PROJECT_STATUS[s].label}`, projectId: p.id, orgId: p.orgId ?? undefined })
  const assign = (p: Project, ids: string[]) => actions.assign([['project', p.id], ...(p.orgId ? [['org', p.orgId] as ['org', string]] : [])], ids)
  const arrastre = useArrastre((id, s) => { const p = all.find((x) => x.id === id); if (p) move(p, s as ProjectStatus) })
  const cols: Col<Project>[] = [
    { id: 'cliente', label: 'Cliente', tipo: 'lista', valor: cliente, ver: (p) => (p.orgId ? <OrgLink id={p.orgId} className="font-medium" /> : <span className="text-muted-foreground">Propio</span>) },
    { id: 'proyecto', label: 'Proyecto', tipo: 'lista', valor: (p) => p.name, ver: (p) => <Link to={`/proyectos/${p.id}`} className="font-medium hover:text-primary hover:underline">{p.name}</Link> },
    { id: 'servicio', label: 'Servicio', tipo: 'lista', valor: (p) => servicio(p.service), orden: SERVICIOS.map((s) => s.label), ver: (p) => <ServicioChip id={p.service} /> },
    { id: 'estado', label: 'Estado', tipo: 'lista', valor: (p) => PROJECT_STATUS[p.status].label, orden: FASES.map((f) => f.label), ver: (p) => <FaseTablero valor={p.status} fases={FASES} nombre={p.name} mover={(s) => move(p, s as ProjectStatus)} /> },
    { id: 'salud', label: 'Cómo va', tipo: 'lista', valor: (p) => HEALTH[p.health].label, orden: ['En riesgo', 'Atención', 'Va bien'], ver: (p) => <HealthBadge health={p.health} /> },
    { id: 'responsable', label: 'Responsable', tipo: 'lista', valor: (p) => nombres(ownersOf(p)), varios: (p) => ownersOf(p).map((id) => personOf(ds, id)!.name), ver: (p) => <Responsables ids={ownersOf(p)} de={p.name} onChange={(ids) => assign(p, ids)} align="start" className="-ml-1.5" /> },
    { id: 'importe', label: 'Contratado', tipo: 'num', unidad: '€', valor: (p) => valor(p) || null, ver: (p) => <b className="font-semibold">{valor(p) ? fmtMoney(valor(p)) : ''}</b>, suma: fmtMoney },
    { id: 'avance', label: 'Avance', tipo: 'num', unidad: '%', valor: (p) => p.progress, ver: (p) => `${p.progress} %` },
    { id: 'hito', label: 'Próximo hito', tipo: 'fecha', valor: (p) => (p.status === 'terminado' ? null : p.nextMilestone.date), ver: (p) => (p.status === 'terminado' ? '' : fmtDate(p.nextMilestone.date)) },
  ]
  const tb = useTablero({ id: 'proyectos', filas: all.filter((p) => service === 'todos' || p.service === service).sort((a, b) => HEALTH_ORDER[a.health] - HEALTH_ORDER[b.health] || a.nextMilestone.date.localeCompare(b.nextMilestone.date)), cols, rapidas: [{ id: 'mios', label: 'Míos', test: (p) => p.status !== 'terminado' && ownersOf(p).includes(me.id) }, { id: 'riesgo', label: 'Con problemas', test: (p) => p.status !== 'terminado' && p.health !== 'verde' }, { id: 'semana', label: 'Hito esta semana', test: (p) => p.status !== 'terminado' && daysFromToday(p.nextMilestone.date) <= 7 }] })

  const card = (p: Project) => {
    const espera = projectDecisions(ds, p.id), nuevas = p.orgId ? openDeals(ds, p.orgId) : []
    return (
      <article key={p.id} {...arrastre.tarjeta(p.id)} aria-label={`${cliente(p)}: ${p.name}`} className="rounded-lg border bg-card p-3 shadow-card">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <h3 className="font-sans text-sm leading-snug font-semibold tracking-normal"><Link to={`/proyectos/${p.id}`} className="hover:text-primary hover:underline">{p.orgId ? cliente(p) : p.name}</Link></h3>
            <p className="text-[13px] text-soft">{p.orgId ? p.name : 'Trabajo propio'}</p>
          </div>
          <ActionMenu label={`Mover: ${p.name}`} trigger={<Button variant="ghost" size="icon-sm" className="-mt-1.5 -mr-1.5 -mb-2 text-muted-foreground"><Ellipsis size={16} /></Button>} items={FASES.filter((f) => f.id !== p.status).map((f) => ({ label: `Pasar a ${f.label}`, icon: <ArrowRight size={15} className="text-muted-foreground" />, onSelect: () => move(p, f.id) }))} />
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-1.5"><ServicioChip id={p.service} />{p.health !== 'verde' && <HealthBadge health={p.health} />}</p>
        <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><Progress value={p.progress} label={`Avance de ${p.name}`} className="flex-1" /><span className="tnum">{p.progress} %</span></p>
        {p.status !== 'terminado' && <p className="mt-2 flex gap-1.5 text-[13px] leading-snug text-soft"><Flag size={13} className="mt-[3px] shrink-0 text-muted-foreground" aria-hidden /><span>{p.nextMilestone.title}, {fmtDate(p.nextMilestone.date)}</span></p>}
        {espera.length > 0 && <p className="mt-1 text-[13px] font-medium text-primary">Espera la decisión {espera.map((d) => d.code).join(', ')}</p>}
        {nuevas[0] && <p className="mt-1 flex gap-1.5 text-[13px] leading-snug text-primary"><Plus size={13} className="mt-[3px] shrink-0" aria-hidden /><span>{nuevas[0].title}, {fmtMoney(nuevas[0].value)}</span></p>}
        <div className="mt-2 flex items-center justify-between gap-2"><span className="tnum text-sm font-semibold">{valor(p) ? fmtMoney(valor(p)) : ''}</span><Responsables solo ids={ownersOf(p)} de={p.name} onChange={(ids) => assign(p, ids)} className="-mr-1.5" /></div>
      </article>
    )
  }
  return (
    <>
      <PageHeader title="Proyectos" text={`${plural(clients, 'cliente')} y ${plural(all.length, 'proyecto')}. Cada tarjeta es un cliente con su trabajo en marcha.`} actions={<><Button asChild variant="outline"><Link to="/leads">Convertir un lead<ArrowRight size={15} aria-hidden /></Link></Button><Button onClick={() => setOferta(true)}><Plus size={16} aria-hidden />Servicio nuevo</Button></>} />
      {oferta && <OfertaNueva onClose={() => setOferta(false)} />}
      <Resumen />
      <Servicios value={service} onChange={setService} count={(s) => all.filter((p) => s === 'todos' || p.service === s).length} />
      <BarraTablero tb={tb} />
      {tb.vista === 'lista' ? <ListaTablero tb={tb} clave={(p) => p.id} abrir={(p) => go(`/proyectos/${p.id}`)} nada="Ningún proyecto" /> : <>
      <div role="group" aria-label="Estado" className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
        {FASES.map((s) => <button key={s.id} type="button" aria-pressed={phone === s.id} onClick={() => setPhone(s.id)} className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium', phone === s.id ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{s.label} <span className="tnum font-normal">{tb.filas.filter((p) => p.status === s.id).length}</span></button>)}
      </div>
      <div className="lg:-m-1 lg:overflow-x-auto lg:p-1">
        <div className="grid grid-cols-1 gap-3 lg:min-w-[62rem] lg:grid-cols-[1fr_1.9fr_1fr_1fr_1fr] lg:items-start">
          {FASES.map((s) => {
            const list = tb.filas.filter((p) => p.status === s.id)
            return (
              <section key={s.id} data-etapa={s.id} aria-label={`${s.label}: ${plural(list.length, 'proyecto')}`} {...arrastre.columna(s.id)} className={cn('min-w-0 rounded-xl bg-foreground/[0.045] p-2', phone !== s.id && 'max-lg:hidden')}>
                <h2 className={cn('px-1.5 pt-1 pb-2.5 font-sans text-sm tracking-normal', s.id === 'terminado' && 'text-primary')}>{s.label} <span className="tnum font-normal text-muted-foreground">{list.length}</span></h2>
                <div className={cn('grid grid-cols-1 gap-2', s.id === 'activo' && 'xl:grid-cols-2')}>{list.map(card)}{!list.length && <p className="px-3 py-5 text-center text-[13px] text-muted-foreground">Ninguno</p>}</div>
              </section>
            )
          })}
        </div>
      </div>
      </>}
    </>
  )
}
