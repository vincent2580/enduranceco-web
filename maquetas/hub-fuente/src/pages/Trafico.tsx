import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Badge, Card, CardHeader } from '@/components/ui'
import { activasHace, deCampana, organico, pagado, PLATAFORMAS, plataforma, semanas, type Suma } from '@/data/captacion'
import { correosDe } from '@/data/flujo'
import { NETS, SERIES, sumRows } from '@/data/trafico'
import { fmtDay, fmtMoney, plural } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'
import { Caja, Cifra } from './facturacion/piezas'
import { Cabecera, Cambio, type Dias, Dona, entre, euro, GraficoSemanas, LeyendaOrigen, Periodo, useColores } from './trafico/piezas'
import { fmtNum, fmtPct, Net } from './trafico/util'

const Ver = ({ to, children }: { to: string; children: string }) => <Link to={to} className="flex items-center gap-1 pt-0.5 text-[13px] font-medium text-primary hover:underline">{children}<ArrowRight size={14} aria-hidden /></Link>
/** Enlaces de cuando Tráfico eran siete pestañas. */
const VIEJAS: Record<string, string> = { ideas: 'ideas', contenido: 'piezas', calendario: 'calendario', ebook: 'formularios', contactos: 'formularios', flujo: 'flujo' }

/** Todo lo que trae gente en una pantalla: lo orgánico frente a los anuncios, y un resumen de cada apartado. */
export default function Trafico() {
  const t = useTrafico()
  const { skin } = useHub()
  const color = useColores()
  const [params] = useSearchParams()
  const [dias, setDias] = useState<Dias>('30')
  const vieja = VIEJAS[params.get('vista') ?? '']
  if (vieja) return <Navigate to={`/trafico/contenido?vista=${vieja}${params.get('pieza') ? `&pieza=${params.get('pieza')}` : ''}`} replace />

  const n = Number(dias), ahora = { dias: n }, antes = { dias: n, antes: n }
  /** Los contactos creados en la demo cuentan como orgánicos de hoy. */
  const o: Suma = ((s) => ({ ...s, leads: s.leads + t.added.length, visits: s.visits + t.added.length }))(organico(ahora))
  const p = pagado(ahora), o0 = organico(antes), p0 = pagado(antes)
  const leads = o.leads + p.leads, leads0 = o0.leads + p0.leads, clientes = o.clients + p.clients, clientes0 = o0.clients + p0.clients, visitas = o.visits + p.visits
  const activas = t.campaigns.filter((c) => c.status === 'activa')
  const gasto = PLATAFORMAS.map((x, i) => {
    const s = t.campaigns.filter((c) => c.platform === x.id).map((c) => deCampana(c.id, ahora)).reduce((a, b) => ({ spend: a.spend + b.spend, leads: a.leads + b.leads }), { spend: 0, leads: 0 })
    return { ...x, ...s, color: [skin.colors.primary, skin.chart[2], skin.chart[4], skin.chart[3]][i] }
  }).filter((x) => x.spend).sort((a, b) => b.spend - a.spend)

  const pct = (a: number, b: number) => (b ? a / b : 0)
  const filas: { label: string; o: string; p: string; /** Quién gana. */ mejor?: 'o' | 'p' }[] = [
    { label: 'Visitas a la web', o: fmtNum(o.visits), p: fmtNum(p.visits), mejor: o.visits > p.visits ? 'o' : 'p' },
    { label: 'Leads', o: fmtNum(o.leads), p: fmtNum(p.leads), mejor: o.leads > p.leads ? 'o' : 'p' },
    { label: 'Visitas que dejan sus datos', o: fmtPct(o.leads, o.visits), p: fmtPct(p.leads, p.visits), mejor: pct(o.leads, o.visits) > pct(p.leads, p.visits) ? 'o' : 'p' },
    { label: 'Clientes nuevos', o: fmtNum(o.clients), p: fmtNum(p.clients), mejor: o.clients > p.clients ? 'o' : o.clients < p.clients ? 'p' : undefined },
    { label: 'Leads que acaban en cliente', o: fmtPct(o.clients, o.leads), p: fmtPct(p.clients, p.leads), mejor: pct(o.clients, o.leads) > pct(p.clients, p.leads) ? 'o' : 'p' },
    { label: 'Inversión en anuncios', o: 'Nada', p: fmtMoney(p.spend) },
    { label: 'Coste por lead', o: 'Sin coste de anuncios', p: euro(entre(p.spend, p.leads)) },
    { label: 'Coste por cliente', o: 'Sin coste de anuncios', p: euro(entre(p.spend, p.clients)) },
  ]
  const redes = NETS.map((x) => ({ ...x, s: sumRows(SERIES.slice(-n), x.id) })).sort((a, b) => b.s.leads - a.s.leads).slice(0, 4)
  const correos = t.forms.map((f) => {
    const c = correosDe(f.flow, f.id === f.flow ? organico(ahora, f.id).leads + pagado(ahora, f.id).leads : 0).reduce((a, x) => ({ sent: a.sent + x.c.sent, opened: a.opened + x.c.opened, answered: a.answered + x.c.answered }), { sent: 0, opened: 0, answered: 0 })
    return { ...f, ...c }
  }).filter((f) => f.sent).sort((a, b) => b.sent - a.sent)
  const revisar = t.pieces.filter((x) => x.status === 'revision'), salen = t.pieces.filter((x) => x.status === 'programada' && x.date).sort((a, b) => a.date!.localeCompare(b.date!))
  const fila = 'flex items-center gap-3 py-2.5 text-sm'
  const gana = pct(p.clients, p.leads) > pct(o.clients, o.leads)

  return (
    <>
      <Cabecera title="Tráfico" text="De dónde llega la gente, cuánto cuesta y cuánta acaba en cliente. Cifras inventadas." actions={<Periodo value={dias} onChange={setDias} />} />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Cifra label="Leads" value={fmtNum(leads)} note={<Cambio dias={dias} now={leads} prev={leads0} />} />
        <Cifra label="Inversión" value={fmtMoney(p.spend)} note={<Cambio dias={dias} now={p.spend} prev={p0.spend} mejor="igual" />} />
        <Cifra label="Coste por lead" value={euro(entre(p.spend, p.leads))} note={<Cambio dias={dias} now={entre(p.spend, p.leads)} prev={entre(p0.spend, p0.leads)} mejor="baja" />} />
        <Cifra label="Conversión a cliente" value={fmtPct(clientes, leads)} note={<Cambio dias={dias} now={entre(clientes, leads)} prev={entre(clientes0, leads0)} />} />
        <Cifra label="Clientes nuevos" value={clientes} note={<Cambio dias={dias} now={clientes} prev={clientes0} />} />
        <Cifra label="Coste por cliente" value={euro(entre(p.spend, p.clients))} note={<Cambio dias={dias} now={entre(p.spend, p.clients)} prev={entre(p0.spend, p0.clients)} mejor="baja" />} />
        <Cifra label="Visitas a la web" value={fmtNum(visitas)} note={<Cambio dias={dias} now={visitas} prev={o0.visits + p0.visits} />} />
        <Cifra label="Campañas activas" value={activas.length} note={<Cambio dias={dias} now={activas.length} prev={activasHace(t.campaigns, n)} mejor="igual" />} />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Card className="min-w-0">
          <CardHeader title="Leads por semana" text="Orgánico frente a pagado, últimas 12 semanas" action={<LeyendaOrigen />} />
          <div className="px-4 pb-4"><GraficoSemanas data={semanas(12)} /></div>
        </Card>
        <Caja title="De dónde vienen los leads">
          <Dona titulo="Leads por origen" centro={fmtNum(leads)} texto="leads" partes={[
            { label: 'Orgánico', value: o.leads, color: color.organico, note: fmtPct(o.leads, leads), sub: plural(o.leads, 'lead') },
            { label: 'Pagado', value: p.leads, color: color.pagado, note: fmtPct(p.leads, leads), sub: plural(p.leads, 'lead') },
          ]} />
        </Caja>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader title="Orgánico frente a pagado" text={`${o.leads > p.leads ? 'Lo orgánico trae más leads' : 'Los anuncios traen más leads'} y ${gana ? 'los anuncios convierten mejor' : 'lo orgánico convierte mejor'}.`} />
          <table className="tnum w-full text-sm">
            <thead><tr className="border-y bg-muted/60 text-[13px] text-soft"><th scope="col" className="px-5 py-2 text-left font-medium"><span className="sr-only">Dato</span></th><th scope="col" className="px-3 py-2 text-right font-semibold">Orgánico</th><th scope="col" className="px-3 py-2 pr-5 text-right font-semibold">Pagado</th></tr></thead>
            <tbody className="divide-y">
              {filas.map((f) => (
                <tr key={f.label}>
                  <th scope="row" className="px-5 py-2 text-left font-normal text-soft">{f.label}</th>
                  <td className={cn('px-3 py-2 text-right', f.mejor === 'o' && 'font-semibold text-ok', f.o.length > 9 && 'text-[13px] text-muted-foreground')}>{f.o}</td>
                  <td className={cn('px-3 py-2 pr-5 text-right', f.mejor === 'p' && 'font-semibold text-ok')}>{f.p}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Caja title="Inversión y coste por lead" action={<Ver to="/trafico/anuncios">Anuncios</Ver>}>
          <Dona titulo="Inversión por plataforma" centro={fmtMoney(p.spend)} texto="invertidos" partes={gasto.map((x) => ({ label: x.name, value: x.spend, color: x.color, note: fmtMoney(x.spend), sub: x.leads ? `${euro(x.spend / x.leads)} por lead` : 'Sin leads' }))} />
        </Caja>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Caja title="Campañas activas" action={<Ver to="/trafico/anuncios">Anuncios</Ver>}>
          <ul className="divide-y">
            {activas.slice(0, 5).map((c) => { const s = deCampana(c.id, ahora); return <li key={c.id} className={fila}><span className="min-w-0 flex-1"><span className="block truncate font-medium">{c.name}</span><span className="text-[13px] text-muted-foreground">{plataforma(c.platform)}</span></span><span className="tnum text-right"><span className="block font-semibold">{plural(s.leads, 'lead')}</span><span className="text-[13px] text-muted-foreground">{s.leads ? `${euro(s.spend / s.leads)} cada uno` : 'Acaba de empezar'}</span></span></li> })}
            {!activas.length && <li className="py-2.5 text-sm text-muted-foreground">Ninguna campaña en marcha.</li>}
          </ul>
        </Caja>
        <Caja title="Redes sociales" action={<Ver to="/trafico/redes">Redes sociales</Ver>}>
          <ul className="divide-y">{redes.map((r) => <li key={r.id} className={fila}><Net id={r.id} /><span className="min-w-0 flex-1 font-medium">{r.name}</span><span className="tnum text-[13px] text-muted-foreground max-sm:hidden">{fmtNum(r.s.reach)} de alcance</span><span className="tnum w-24 text-right font-semibold">{plural(r.s.leads, 'descarga')}</span></li>)}</ul>
        </Caja>
        <Caja title="Email" action={<Ver to="/trafico/email">Email</Ver>}>
          <ul className="divide-y">{correos.slice(0, 4).map((f) => <li key={f.id} className={fila}><span className="min-w-0 flex-1 font-medium">{f.name}</span><span className="tnum text-[13px] text-muted-foreground max-sm:hidden">{fmtNum(f.sent)} enviados</span><span className="tnum w-24 text-right font-semibold">{fmtPct(f.opened, f.sent)} abren</span></li>)}</ul>
        </Caja>
        <Caja title="Contenido" action={<Ver to="/trafico/contenido">Contenido</Ver>}>
          <ul className="divide-y">
            {revisar.slice(0, 2).map((x) => <li key={x.id}><Link to={`/trafico/contenido?vista=piezas&pieza=${x.id}`} className={cn(fila, 'hover:text-primary')}><span className="min-w-0 flex-1 truncate font-medium">{x.title}</span><Badge tone="warn">Por aprobar</Badge></Link></li>)}
            {salen.slice(0, 3).map((x) => <li key={x.id}><Link to={`/trafico/contenido?vista=piezas&pieza=${x.id}`} className={cn(fila, 'hover:text-primary')}><span className="min-w-0 flex-1 truncate font-medium">{x.title}</span><span className="tnum text-[13px] text-muted-foreground">Sale {fmtDay(x.date!)}, {x.time}</span></Link></li>)}
            {!revisar.length && !salen.length && <li className="py-2.5 text-sm text-muted-foreground">Nada en marcha.</li>}
          </ul>
        </Caja>
      </div>
    </>
  )
}
