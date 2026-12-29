import { IA } from '@/nombre-asistente'
import { ArrowRight, CalendarClock, CircleAlert, HandCoins, type LucideIcon, Palmtree, Scale, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { HealthBadge, PageHeader } from '@/components/shared'
import { Card, CardHeader } from '@/components/ui'
import { TODAY, toDay } from '@/data/build'
import { LEAD_STAGES } from '@/data/leads'
import { SERVICIOS } from '@/data/servicios'
import { porMes, resumen, suma, totalOf, vencidas } from '@/lib/dinero'
import { capital, fmtDate, fmtLong, fmtMoney, plural } from '@/lib/format'
import { contractsEndingSoon, isClient, orgOf, ownersOf, personOf, realProjects, team } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { cuantos, useLeads } from '@/state/leads'
import { GraficoMeses, Leyenda } from './facturacion/piezas'
import { HEALTH_ORDER } from './proyecto/util'

const Dato = ({ to, label, value, note }: { to: string; label: string; value: string; note: string }) => (
  <Link to={to} className="block rounded-xl border bg-card px-5 py-4 shadow-card transition-colors hover:border-ring">
    <span className="block text-[13px] text-muted-foreground">{label}</span>
    <span className="tnum mt-0.5 block font-heading text-[26px] leading-tight font-semibold tracking-tight">{value}</span>
    <span className="mt-1 block text-[13px] text-muted-foreground">{note}</span>
  </Link>
)
const Ver = ({ to, children }: { to: string; children: string }) => <Link to={to} className="flex items-center gap-1 pt-0.5 text-[13px] font-medium text-primary hover:underline">{children}<ArrowRight size={14} aria-hidden /></Link>

/** El negocio en una pantalla: ventas, clientes, dinero y lo que pide atención. */
export default function Dashboard() {
  const { ds, modules } = useHub()
  const { rows } = useLeads()
  const open = rows.filter((l) => l.stage !== 'perdido')
  const live = realProjects(ds).filter((p) => p.status !== 'terminado')
  const marcha = live.filter((p) => p.status !== 'en_pausa')
  const month = toDay(TODAY).slice(0, 7), m = resumen(ds, (d) => d.startsWith(month))
  const debe = ds.invoices.filter((f) => !f.paidOn), tarde = vencidas(ds)
  const etapas = LEAD_STAGES.slice(0, 4).map((s) => ({ ...s, list: open.filter((l) => l.stage === s.id) })), max = Math.max(1, ...etapas.map((e) => e.list.length))
  const fuera = team(ds).filter((p) => p.availability !== 'disponible')
  const avisos: { icon: LucideIcon; text: string; note: string; to: string; bad?: boolean }[] = [
    ...(modules.facturacion && tarde.length ? [{ icon: HandCoins, text: `${plural(tarde.length, 'factura')} fuera de plazo`, note: fmtMoney(suma(tarde, totalOf)), to: '/facturacion/cobros', bad: true }] : []),
    ...live.filter((p) => p.health === 'rojo').map((p) => ({ icon: CircleAlert, text: `${orgOf(ds, p.orgId)?.name ?? p.name} está en riesgo`, note: p.healthNote, to: `/proyectos/${p.id}`, bad: true })),
    ...(modules.direccion && ds.decisions.length ? [{ icon: Scale, text: `${plural(ds.decisions.length, 'decisión', 'decisiones')} por contestar`, note: 'En Dirección', to: '/direccion' }] : []),
    ...contractsEndingSoon(ds, 30).map((c) => ({ icon: CalendarClock, text: `Acaba el contrato de ${orgOf(ds, c.orgId)?.name}`, note: fmtDate(c.end), to: `/clientes/${c.orgId}` })),
    ...fuera.map((p) => { const n = live.filter((x) => ownersOf(x).length === 1 && ownersOf(x)[0] === p.id).length; return { icon: Palmtree, text: `${p.name} está fuera`, note: `${p.availabilityNote}.${n ? ` Lleva ${plural(n, 'proyecto')} sin nadie más` : ''}`, to: '/equipo/vacaciones' } }),
    ...(modules.asistente && ds.proposals.length ? [{ icon: Sparkles, text: `${IA.El} propone ${plural(ds.proposals.length, 'cambio')}`, note: 'Una persona los aprueba', to: '/asistente' }] : []),
  ]
  return (
    <>
      <PageHeader eyebrow={capital(fmtLong(TODAY.toISOString()))} title="Dashboard" text="Cómo va el negocio hoy." />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Dato to="/leads" label="Leads abiertos" value={String(cuantos(open))} note={`${fmtMoney(suma(open, (l) => l.value))} en juego`} />
        <Dato to="/proyectos" label="Clientes" value={String(ds.orgs.filter((o) => isClient(ds, o.id)).length)} note={`${plural(marcha.length, 'proyecto')} en marcha`} />
        <Dato to="/facturacion" label="Facturado este mes" value={fmtMoney(m.facturado)} note={`Margen: ${fmtMoney(m.margen)}`} />
        <Dato to="/facturacion/cobros" label="Por cobrar" value={fmtMoney(suma(debe, totalOf))} note={`${plural(debe.length, 'factura')}, con IVA`} />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Card>
            <CardHeader title="Ingresos y gastos, últimos 6 meses" action={<Leyenda />} />
            <div className="px-4 pb-4"><GraficoMeses data={porMes(ds, 6)} className="h-56" /></div>
          </Card>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Card>
              <CardHeader title="Leads por etapa" action={<Ver to="/leads">Leads</Ver>} />
              <ul className="grid gap-3 px-5 pb-5 text-sm">
                {etapas.map((e) => <li key={e.id}><span className="flex justify-between gap-3"><span>{e.label}</span><span className="tnum font-medium">{e.list.length}</span></span><span aria-hidden className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(e.list.length / max) * 100}%` }} /></span></li>)}
              </ul>
            </Card>
            <Card>
              <CardHeader title="Por servicio" action={<Ver to="/proyectos">Clientes</Ver>} />
              <table className="tnum mx-5 mb-4 w-[calc(100%-2.5rem)] text-sm [&_td]:border-t [&_td]:py-2 [&_th]:pb-1.5 [&_th]:text-[13px] [&_th]:font-normal [&_th]:text-muted-foreground [&_:is(td,th):not(:first-child)]:text-right">
                <thead><tr><th className="text-left">Servicio</th><th>Leads</th><th>Proyectos</th></tr></thead>
                <tbody>{SERVICIOS.map((s) => <tr key={s.id}><td>{s.label}</td><td>{open.filter((l) => l.service === s.id).length}</td><td>{live.filter((p) => p.service === s.id).length}</td></tr>)}</tbody>
              </table>
            </Card>
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Card>
            <CardHeader title="Pide atención" />
            <ul className="divide-y border-t">
              {avisos.map((a) => <li key={a.text}><Link to={a.to} className="flex items-start gap-3 px-5 py-3 text-sm hover:bg-muted/60"><a.icon size={17} className={a.bad ? 'mt-0.5 shrink-0 text-bad' : 'mt-0.5 shrink-0 text-primary'} aria-hidden /><span className="min-w-0"><span className="block font-medium">{a.text}</span><span className="block text-[13px] text-muted-foreground">{a.note}</span></span></Link></li>)}
              {!avisos.length && <li className="px-5 py-4 text-sm text-muted-foreground">Nada pendiente.</li>}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Próximos hitos" />
            <ul className="divide-y border-t">
              {[...marcha].sort((a, b) => a.nextMilestone.date.localeCompare(b.nextMilestone.date) || HEALTH_ORDER[a.health] - HEALTH_ORDER[b.health]).slice(0, 5).map((p) => (
                <li key={p.id}><Link to={`/proyectos/${p.id}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-muted/60"><span className="min-w-0 flex-1"><span className="block truncate font-medium">{orgOf(ds, p.orgId)?.name ?? p.name}</span><span className="block truncate text-[13px] text-muted-foreground">{p.nextMilestone.title}, {ownersOf(p).map((id) => personOf(ds, id)?.name.split(' ')[0]).join(' y ')}</span></span>{p.health !== 'verde' && <HealthBadge health={p.health} />}<span className="tnum text-[13px] text-soft">{fmtDate(p.nextMilestone.date)}</span></Link></li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  )
}
