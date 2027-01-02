import { Pause, Play, Plus } from 'lucide-react'
import { useState } from 'react'
import { ServicioChip } from '@/components/servicio'
import { BarraTablero, type Col, ListaTablero, useTablero } from '@/components/tablero'
import { Badge, Button, Dialog, Input } from '@/components/ui'
import { activasHace, type Campana, deCampana, type EstadoCampana, pagado, PLATAFORMAS, plataforma, type PlataformaId, type Suma } from '@/data/captacion'
import type { Tone } from '@/lib/constants'
import { fmtMoney } from '@/lib/format'
import { useTrafico } from '@/state/trafico'
import { Cifra } from '../facturacion/piezas'
import { Campo, Select } from '../slack/campos'
import { Cabecera, Cambio, type Dias, entre, euro, Periodo } from './piezas'
import { fmtNum, fmtPct } from './util'

const ESTADO: Record<EstadoCampana, { label: string; tone: Tone }> = { activa: { label: 'Activa', tone: 'ok' }, pausa: { label: 'En pausa', tone: 'warn' }, terminada: { label: 'Terminada', tone: 'neutral' } }
type Fila = Campana & { s: Suma; formName: string }

/** Las campañas de pago: cuánto se gasta en cada una y qué trae. */
export function Anuncios() {
  const t = useTrafico()
  const [dias, setDias] = useState<Dias>('30')
  const [open, setOpen] = useState<string | null>(null)
  const n = Number(dias), p = pagado({ dias: n }), p0 = pagado({ dias: n, antes: n })
  const filas: Fila[] = t.campaigns.map((c) => ({ ...c, s: deCampana(c.id, { dias: n }), formName: t.forms.find((f) => f.id === c.form)?.name ?? '' }))
  const cols: Col<Fila>[] = [
    { id: 'nombre', label: 'Campaña', tipo: 'texto', valor: (c) => c.name, ver: (c) => <button type="button" onClick={() => setOpen(c.id)} className="text-left font-medium hover:text-primary hover:underline">{c.name}</button> },
    { id: 'donde', label: 'Dónde', tipo: 'lista', valor: (c) => plataforma(c.platform) },
    { id: 'formulario', label: 'Formulario', tipo: 'lista', valor: (c) => c.formName, ver: (c) => (t.offer(c.form) ? <ServicioChip id={c.form} /> : c.formName) },
    { id: 'estado', label: 'Estado', tipo: 'lista', valor: (c) => ESTADO[c.status].label, orden: Object.values(ESTADO).map((e) => e.label), ver: (c) => <Badge tone={ESTADO[c.status].tone}>{ESTADO[c.status].label}</Badge> },
    { id: 'inversion', label: 'Inversión', tipo: 'num', unidad: '€', valor: (c) => c.s.spend, ver: (c) => fmtMoney(c.s.spend), suma: fmtMoney },
    { id: 'clics', label: 'Clics', tipo: 'num', valor: (c) => c.s.visits, ver: (c) => fmtNum(c.s.visits), suma: fmtNum },
    { id: 'leads', label: 'Leads', tipo: 'num', valor: (c) => c.s.leads, ver: (c) => <b className="font-semibold">{c.s.leads}</b>, suma: fmtNum },
    { id: 'cpl', label: 'Coste por lead', tipo: 'num', unidad: '€', valor: (c) => entre(c.s.spend, c.s.leads), ver: (c) => euro(entre(c.s.spend, c.s.leads)) },
    { id: 'accion', label: 'Acciones', tipo: 'num', acciones: true, valor: () => null, ver: (c) => (c.status === 'terminada' ? null : <Button size="sm" variant="outline" title={c.status === 'activa' ? 'Pausar' : 'Activar'} className="lg:max-[1360px]:size-8 lg:max-[1360px]:p-0" onClick={() => alternar(c)}>{c.status === 'activa' ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}<span className="lg:max-[1360px]:sr-only">{c.status === 'activa' ? 'Pausar' : 'Activar'}</span></Button>) },
  ]
  const alternar = (c: Campana) => t.setCampaign(c.id, c.status === 'activa' ? { status: 'pausa' } : { status: 'activa', hasta: undefined }, { text: c.status === 'activa' ? 'Campaña en pausa (simulado)' : 'Campaña en marcha (simulado)', detail: c.name })
  const tb = useTablero({ id: 'anuncios', filas, cols, soloLista: true })
  const activas = t.campaigns.filter((c) => c.status === 'activa').length, c = filas.find((x) => x.id === open)
  return (
    <>
      <Cabecera title="Anuncios" text="Cuánto se gasta en cada campaña y cuántos leads trae. Importes sin IVA." actions={<><Periodo value={dias} onChange={setDias} /><Button onClick={() => setOpen('nueva')}><Plus size={16} aria-hidden />Campaña nueva</Button></>} />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Cifra label="Inversión" value={fmtMoney(p.spend)} note={<Cambio dias={dias} now={p.spend} prev={p0.spend} mejor="igual" />} />
        <Cifra label="Leads" value={p.leads} note={<Cambio dias={dias} now={p.leads} prev={p0.leads} />} />
        <Cifra label="Coste por lead" value={euro(entre(p.spend, p.leads))} note={<Cambio dias={dias} now={entre(p.spend, p.leads)} prev={entre(p0.spend, p0.leads)} mejor="baja" />} />
        <Cifra label="Campañas activas" value={activas} note={<Cambio dias={dias} now={activas} prev={activasHace(t.campaigns, n)} mejor="igual" />} />
      </div>
      <BarraTablero tb={tb} />
      <ListaTablero tb={tb} clave={(x) => x.id} abrir={(x) => setOpen(x.id)} nada="Ninguna campaña" />
      {c && <Detalle key={c.id} c={c} alternar={() => alternar(c)} onClose={() => setOpen(null)} />}
      {open === 'nueva' && <Detalle onClose={() => setOpen(null)} />}
    </>
  )
}

function Detalle({ c, alternar, onClose }: { c?: Fila; alternar?: () => void; onClose: () => void }) {
  const t = useTrafico()
  const [name, setName] = useState(c?.name ?? '')
  const [platform, setPlatform] = useState<PlataformaId>(c?.platform ?? 'linkedin')
  const [form, setForm] = useState(c?.form ?? 'taller')
  const [budget, setBudget] = useState(String(c?.budget ?? 5))
  const ok = name.trim() && Number(budget) > 0
  const save = () => {
    const d = { name: name.trim(), platform, form, budget: Number(budget) }
    if (c) t.setCampaign(c.id, d, { text: 'Campaña guardada', detail: d.name })
    else t.addCampaign(d)
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={c ? c.name : 'Campaña nueva'} text={c ? `${plataforma(c.platform)}. Desde hace ${c.desde} días.` : 'Es una demo: no se publica ni se gasta nada.'}>
      {c && (
        <dl className="tnum mb-5 grid grid-cols-3 gap-x-4 gap-y-3 rounded-xl bg-muted/60 px-4 py-3 text-sm [&_dd]:font-semibold [&_dt]:text-[13px] [&_dt]:text-muted-foreground">
          <div><dt>Inversión</dt><dd>{fmtMoney(c.s.spend)}</dd></div><div><dt>Leads</dt><dd>{c.s.leads}</dd></div><div><dt>Coste por lead</dt><dd>{euro(entre(c.s.spend, c.s.leads))}</dd></div>
          <div><dt>Se ve</dt><dd>{fmtNum(c.s.imp)} veces</dd></div><div><dt>Hacen clic</dt><dd>{fmtPct(c.s.visits, c.s.imp)}</dd></div><div><dt>Dejan sus datos</dt><dd>{fmtPct(c.s.leads, c.s.visits)}</dd></div>
        </dl>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Nombre" className="sm:col-span-2"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Taller para equipos de venta" /></Campo>
        <Campo label="Dónde"><Select value={platform} onChange={setPlatform} options={PLATAFORMAS.map((x) => ({ value: x.id, label: x.name }))} /></Campo>
        <Campo label="Presupuesto al día (euros)"><Input type="number" min={1} value={budget} onChange={(e) => setBudget(e.target.value)} className="tnum" /></Campo>
        <Campo label="Lleva al formulario" className="sm:col-span-2"><Select value={form} onChange={setForm} options={t.forms.map((f) => ({ value: f.id, label: f.name }))} /></Campo>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {c && c.status !== 'terminada' && <Button variant="outline" className="mr-auto" onClick={() => { alternar!(); onClose() }}>{c.status === 'activa' ? 'Pausar' : 'Activar'}</Button>}
        <Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!ok} onClick={save}>{c ? 'Guardar' : 'Crear campaña'}</Button>
      </div>
    </Dialog>
  )
}
