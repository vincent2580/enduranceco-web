import { IA } from '@/nombre-asistente'
import { ArrowDown, ArrowRight, ArrowUp, CalendarClock, CircleAlert, HandCoins, type LucideIcon, Palmtree, Scale, SlidersHorizontal, Sparkles } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { Embudo } from '@/components/graficas'
import { HealthBadge } from '@/components/shared'
import { Button, Card, CardHeader, Dialog, Switch } from '@/components/ui'
import { TODAY, toDay } from '@/data/build'
import { LEAD_STAGES } from '@/data/leads'
import { colorDe, SERVICIOS } from '@/data/servicios'
import { porMes, resumen, suma, totalOf, vencidas } from '@/lib/dinero'
import { fmtDate, fmtMoney, plural } from '@/lib/format'
import { contractsEndingSoon, isClient, orgOf, ownersOf, personOf, realProjects, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { cuantos, useLeads } from '@/state/leads'
import { GraficoMeses, Leyenda } from './facturacion/piezas'
import { Comparar } from './Comparar'
import { Dona } from './trafico/piezas'
import { HEALTH_ORDER } from './proyecto/util'

const Dato = ({ to, label, value, note }: { to: string; label: string; value: string; note: string }) => (
  <Link to={to} className="block rounded-xl border bg-card px-5 py-4 shadow-card transition-colors hover:border-ring">
    <span className="block text-[13px] text-muted-foreground">{label}</span>
    <span className="tnum mt-0.5 block font-heading text-[26px] leading-tight font-semibold tracking-tight">{value}</span>
    <span className="mt-1 block text-[13px] text-muted-foreground">{note}</span>
  </Link>
)
const Ver = ({ to, children }: { to: string; children: string }) => <Link to={to} className="flex items-center gap-1 pt-0.5 text-[13px] font-medium text-primary hover:underline">{children}<ArrowRight size={14} aria-hidden /></Link>

type BloqueId = 'dinero' | 'atencion' | 'embudo' | 'servicios' | 'hitos' | 'comparar'
const NOMBRES: Record<BloqueId, string> = { dinero: 'Ingresos y gastos', atencion: 'Pide atención', embudo: 'Del lead al cliente', servicios: 'Leads por servicio', hitos: 'Próximos hitos', comparar: 'Comparar' }
const ORDEN: BloqueId[] = ['dinero', 'atencion', 'embudo', 'servicios', 'hitos', 'comparar']
/** Lo que ha elegido cada persona. Vive mientras la página está abierta. */
const elegido = new Map<string, { orden: BloqueId[]; quitados: BloqueId[] }>()

/** El negocio en una pantalla: ventas, clientes, dinero y lo que pide atención. */
export default function Dashboard() {
  const { ds, modules, me } = useHub()
  const [ajustar, setAjustar] = useState(false), [, pinta] = useState(0)
  const { orden, quitados } = elegido.get(me.id) ?? { orden: ORDEN, quitados: [] }
  const set = (p: Partial<{ orden: BloqueId[]; quitados: BloqueId[] }>) => { elegido.set(me.id, { ...(elegido.get(me.id) ?? { orden: ORDEN, quitados: [] }), ...p }); pinta((n) => n + 1) }
  const { rows } = useLeads()
  const open = rows.filter((l) => l.stage !== 'perdido')
  const live = realProjects(ds).filter((p) => p.status !== 'terminado')
  const marcha = live.filter((p) => p.status !== 'en_pausa')
  const month = toDay(TODAY).slice(0, 7), m = resumen(ds, (d) => d.startsWith(month))
  const debe = ds.invoices.filter((f) => !f.paidOn), tarde = vencidas(ds)
  const clientes = ds.orgs.filter((o) => isClient(ds, o.id)).length
  // Quien está en una etapa ya ha pasado por las anteriores, y los clientes, por todas.
  const paso = LEAD_STAGES.slice(0, 4).map((s, i, l) => ({ label: s.label, value: clientes + open.filter((x) => l.findIndex((y) => y.id === x.stage) >= i).length }))
  const porServicio = SERVICIOS.map((s) => ({ ...s, leads: open.filter((l) => l.service === s.id).length })).filter((s) => s.leads)
  const fuera = team(ds).filter((p) => p.availability !== 'disponible')
  const avisos: { icon: LucideIcon; text: string; note: string; to: string; bad?: boolean }[] = [
    ...(modules.facturacion && tarde.length ? [{ icon: HandCoins, text: `${plural(tarde.length, 'factura')} fuera de plazo`, note: fmtMoney(suma(tarde, totalOf)), to: '/facturacion/cobros', bad: true }] : []),
    ...live.filter((p) => p.health === 'rojo').map((p) => ({ icon: CircleAlert, text: `${orgOf(ds, p.orgId)?.name ?? p.name} está en riesgo`, note: p.healthNote, to: `/proyectos/${p.id}`, bad: true })),
    ...(modules.direccion && ds.decisions.length ? [{ icon: Scale, text: `${plural(ds.decisions.length, 'decisión', 'decisiones')} por contestar`, note: 'En Dirección', to: '/direccion' }] : []),
    ...contractsEndingSoon(ds, 30).map((c) => ({ icon: CalendarClock, text: `Acaba el contrato de ${orgOf(ds, c.orgId)?.name}`, note: fmtDate(c.end), to: `/clientes/${c.orgId}` })),
    ...fuera.map((p) => { const n = live.filter((x) => ownersOf(x).length === 1 && ownersOf(x)[0] === p.id).length; return { icon: Palmtree, text: `${p.name} está fuera`, note: `${p.availabilityNote}.${n ? ` Lleva ${plural(n, 'proyecto')} sin nadie más` : ''}`, to: '/equipo/vacaciones' } }),
    ...(modules.asistente && ds.proposals.length ? [{ icon: Sparkles, text: `${IA.El} propone ${plural(ds.proposals.length, 'cambio')}`, note: 'Una persona los aprueba', to: '/asistente' }] : []),
  ]
  const bloques: Record<BloqueId, ReactNode> = {
    dinero: <Card><CardHeader title="Ingresos y gastos, últimos 12 meses" action={<Leyenda />} /><div className="px-4 pb-4"><GraficoMeses data={porMes(ds)} alto={300} /></div></Card>,
    atencion: (
      <Card>
        <CardHeader title="Pide atención" />
        <ul className="divide-y border-t">
          {avisos.slice(0, 5).map((a) => <li key={a.text}><Link to={a.to} className="flex items-start gap-3 px-5 py-2.5 text-sm hover:bg-muted/60"><a.icon size={17} className={a.bad ? 'mt-0.5 shrink-0 text-bad' : 'mt-0.5 shrink-0 text-primary'} aria-hidden /><span className="min-w-0"><span className="block font-medium">{a.text}</span><span className="block truncate text-[13px] text-muted-foreground">{a.note}</span></span></Link></li>)}
          {!avisos.length && <li className="px-5 py-4 text-sm text-muted-foreground">Nada pendiente.</li>}
        </ul>
      </Card>
    ),
    embudo: <Card><CardHeader title="Del lead al cliente" text="Cuántos llegan a cada etapa y qué parte pasa de la anterior" action={<Ver to="/leads">Leads</Ver>} /><div className="px-5 pb-5"><Embudo titulo="Del lead al cliente" rows={[...paso, { label: 'Cliente', value: clientes, color: 'var(--ok)' }]} /></div></Card>,
    servicios: <Card><CardHeader title="Leads por servicio" action={<Ver to="/ofertas">Ofertas</Ver>} /><div className="px-5 pb-4"><Dona titulo="Leads por servicio" centro={String(open.length)} texto="leads" partes={porServicio.map((s) => ({ label: s.label, value: s.leads, color: colorDe(s.id), note: s.leads }))} /></div></Card>,
    hitos: (
      <Card>
        <CardHeader title="Próximos hitos" action={<Ver to="/proyectos">Proyectos</Ver>} />
        <ul className="divide-y border-t">
          {[...marcha].sort((a, b) => a.nextMilestone.date.localeCompare(b.nextMilestone.date) || HEALTH_ORDER[a.health] - HEALTH_ORDER[b.health]).slice(0, 5).map((p) => (
            <li key={p.id}><Link to={`/proyectos/${p.id}`} className="flex items-center gap-3 px-5 py-2.5 text-sm hover:bg-muted/60"><span className="min-w-0 flex-1"><span className="block truncate font-medium">{orgOf(ds, p.orgId)?.name ?? p.name}</span><span className="block truncate text-[13px] text-muted-foreground">{p.nextMilestone.title}, {ownersOf(p).map((id) => personOf(ds, id)?.name.split(' ')[0]).join(' y ')}</span></span>{p.health === 'rojo' && <HealthBadge health={p.health} />}<span className="tnum text-[13px] text-soft">{fmtDate(p.nextMilestone.date)}</span></Link></li>
          ))}
        </ul>
      </Card>
    ),
    comparar: <Comparar />,
  }
  return (
    <>
      <h1 className="sr-only">Dashboard</h1>
      <div className="mb-5 flex gap-3 max-sm:flex-col">
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Dato to="/leads" label="Leads abiertos" value={String(cuantos(open))} note={`${fmtMoney(suma(open, (l) => l.value))} en juego`} />
        <Dato to="/proyectos" label="Clientes" value={String(clientes)} note={`${plural(marcha.length, 'proyecto')} en marcha`} />
        <Dato to="/facturacion" label="Facturado este mes" value={fmtMoney(m.facturado)} note={`Margen: ${fmtMoney(m.margen)}`} />
        <Dato to="/facturacion/cobros" label="Por cobrar" value={fmtMoney(suma(debe, totalOf))} note={`${plural(debe.length, 'factura')}, con IVA`} />
      </div>
      <button type="button" aria-label="Personalizar el Dashboard" title="Personalizar" onClick={() => setAjustar(true)} className="flex w-11 shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-medium bg-boton text-soft transition-colors hover:bg-boton-hover max-sm:h-11 max-sm:w-full"><SlidersHorizontal size={17} aria-hidden /><span className="sm:hidden">Personalizar</span></button>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {orden.filter((id) => !quitados.includes(id)).map((id) => <div key={id} data-bloque={id} className={cn('flex min-w-0 [&>section]:w-full', id === 'dinero' && 'lg:col-span-2', id === 'comparar' && 'lg:col-span-2 xl:col-span-3')}>{bloques[id]}</div>)}
      </div>
      {ajustar && <Personalizar orden={orden} quitados={quitados} onOrden={(o) => set({ orden: o })} onQuitados={(q) => set({ quitados: q })} onClose={() => setAjustar(false)} />}
    </>
  )
}

/** Qué tarjetas se ven y en qué orden. Cada persona tiene lo suyo mientras dura la demo. */
function Personalizar({ orden, quitados, onOrden, onQuitados, onClose }: { orden: BloqueId[]; quitados: BloqueId[]; onOrden: (o: BloqueId[]) => void; onQuitados: (q: BloqueId[]) => void; onClose: () => void }) {
  const mueve = (i: number, n: -1 | 1) => { const o = [...orden]; [o[i], o[i + n]] = [o[i + n], o[i]]; onOrden(o) }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Personalizar" text="Elige qué ves y en qué orden. Solo cambia tu pantalla.">
      <ul className="divide-y rounded-xl border">
        {orden.map((id, i) => (
          <li key={id} className="flex items-center gap-2 px-3 py-2 text-sm">
            <Switch checked={!quitados.includes(id)} onCheckedChange={(v: boolean) => onQuitados(v ? quitados.filter((x) => x !== id) : [...quitados, id])} aria-label={`Ver: ${NOMBRES[id]}`} />
            <span className={cn('ml-1 flex-1', quitados.includes(id) && 'text-muted-foreground')}>{NOMBRES[id]}</span>
            <Button variant="ghost" size="icon-sm" disabled={!i} aria-label={`Subir: ${NOMBRES[id]}`} title="Subir" onClick={() => mueve(i, -1)}><ArrowUp size={15} aria-hidden /></Button>
            <Button variant="ghost" size="icon-sm" disabled={i === orden.length - 1} aria-label={`Bajar: ${NOMBRES[id]}`} title="Bajar" onClick={() => mueve(i, 1)}><ArrowDown size={15} aria-hidden /></Button>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex justify-between gap-2"><Button variant="ghost" onClick={() => { onOrden(ORDEN); onQuitados([]) }}>Como al principio</Button><Button onClick={onClose}>Hecho</Button></div>
    </Dialog>
  )
}
