import { ArrowRight, Ellipsis, Plus, UserRoundCheck, X } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Proximo } from '@/components/acciones/Lista'
import { ConvertirDialog } from '@/components/convertir'
import { Fechas, useReservar } from '@/components/fechas'
import { Responsables, useNombres } from '@/components/responsables'
import { type FiltroServicio, ServicioChip, Servicios } from '@/components/servicio'
import { PageHeader } from '@/components/shared'
import { BarraTablero, type Col, FaseTablero, ListaTablero, useArrastre, useTablero } from '@/components/tablero'
import { ActionMenu, Badge, Button, Dialog, Input } from '@/components/ui'
import { LEAD_STAGES, leadStageLabel } from '@/data/leads'
import { SERVICIOS, servicio } from '@/data/servicios'
import type { LeadStage } from '@/data/trafico'
import type { Servicio } from '@/data/types'
import { OPEN_STAGES } from '@/lib/constants'
import { daysFromToday, fmtDate, fmtMoney, plural } from '@/lib/format'
import type { Hueco } from '@/lib/huecos'
import { personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { cuantos, type FilaLead, useLeads } from '@/state/leads'
import { useTrafico } from '@/state/trafico'
import { PerdidoServicio, ServicioDialog } from './cliente/Dialogos'
import { Campo, Select } from './slack/campos'

function NuevoLead({ service, onClose }: { service: Servicio; onClose: () => void }) {
  const t = useTrafico()
  const { me } = useHub()
  const [f, setF] = useState({ name: '', email: '', phone: '', value: '' })
  const [prod, setProd] = useState(service)
  const [consent, setConsent] = useState(false)
  const [hueco, setHueco] = useState<Hueco | null>(null)
  const reservar = useReservar()
  const save = (e: FormEvent) => {
    e.preventDefault()
    const id = t.addManual({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), product: prod, consent, ownerId: me.id, ...(Number(f.value) > 0 ? { deal: { value: Number(f.value) } } : {}) })
    if (hueco) reservar(t.offer(prod)!, hueco, f.name.trim(), id)
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Lead nuevo" text="Es una demo: no escribas datos reales.">
      <form onSubmit={save}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Campo label="Empresa o persona" className="sm:col-span-2"><Input autoFocus required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
          <Campo label="Correo"><Input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Campo>
          <Campo label="Teléfono"><Input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Campo>
          <Campo label="Servicio"><Select value={prod} onChange={(s) => { setProd(s); setHueco(null) }} options={SERVICIOS.map((s) => ({ value: s.id, label: s.label }))} /></Campo>
          <Campo label="Importe (si se sabe)"><Input type="number" min={0} step={10} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} className="tnum" /></Campo>
          <Fechas oferta={t.offer(prod)} value={hueco} onChange={setHueco} className="sm:col-span-2" />
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="size-5 accent-primary" />Ha dado permiso para recibir ofertas</label>
        <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!f.name.trim() || !f.email.trim()}>Añadir lead</Button></div>
      </form>
    </Dialog>
  )
}

const ABIERTAS = LEAD_STAGES.filter((s) => OPEN_STAGES.includes(s.id))
const importe = (l: FilaLead) => (l.value ? fmtMoney(l.value) : '')

/** Quien aún no es cliente, por etapa. Al convertirlo pasa a «Proyectos». */
export default function Leads() {
  const { ds, me } = useHub()
  const { rows, move, assign, add } = useLeads()
  const nombres = useNombres()
  const go = useNavigate()
  const [service, setService] = useState<FiltroServicio>(useSearchParams()[0].get('servicio') ?? 'todos')
  const [phone, setPhone] = useState<LeadStage>('nuevo')
  const [nuevo, setNuevo] = useState(false)
  const [win, setWin] = useState<FilaLead | null>(null)
  const [mas, setMas] = useState<FilaLead | null>(null)
  const [lost, setLost] = useState<FilaLead | null>(null)
  const to = (l: FilaLead, s: LeadStage) => { if (s === l.stage) return; if (s === 'ganado') setWin(l); else if (s === 'perdido') setLost(l); else move(l, s) }
  const arrastre = useArrastre((id, s) => { const l = rows.find((x) => x.id === id); if (l) to(l, s as LeadStage) })
  const cols: Col<FilaLead>[] = [
    { id: 'nombre', label: 'Lead', tipo: 'texto', valor: (l) => l.name, ver: (l) => <Link to={`/leads/${l.orgId}`} className="font-medium hover:text-primary hover:underline">{l.name}</Link> },
    { id: 'oportunidad', label: 'Oportunidad', tipo: 'texto', valor: (l) => l.deal.title },
    { id: 'servicio', label: 'Servicio', tipo: 'lista', valor: (l) => servicio(l.service), orden: SERVICIOS.map((s) => s.label), ver: (l) => <ServicioChip id={l.service} /> },
    { id: 'etapa', label: 'Etapa', tipo: 'lista', valor: (l) => leadStageLabel(l.stage), orden: LEAD_STAGES.map((s) => s.label), ver: (l) => <FaseTablero valor={l.stage} fases={LEAD_STAGES} nombre={l.name} nuevo={l.stage === 'nuevo'} mover={(s) => to(l, s as LeadStage)} /> },
    { id: 'importe', label: 'Importe', tipo: 'num', unidad: '€', valor: (l) => l.value || null, ver: (l) => <b className="font-semibold">{importe(l)}</b>, suma: fmtMoney },
    { id: 'responsable', label: 'Responsable', tipo: 'lista', valor: (l) => nombres(l.ownerIds), varios: (l) => l.ownerIds.map((id) => personOf(ds, id)!.name), ver: (l) => <Responsables ids={l.ownerIds} de={l.name} onChange={(ids) => assign(l, ids)} align="start" className="-ml-1.5" /> },
    { id: 'origen', label: 'Origen', tipo: 'lista', valor: (l) => l.origin },
    { id: 'fecha', label: 'Último cambio', tipo: 'fecha', valor: (l) => l.at, ver: (l) => fmtDate(l.at) },
    { id: 'paso', label: 'Siguiente paso', tipo: 'texto', valor: (l) => (l.stage === 'perdido' ? l.lostReason : l.next), ver: (l) => <span className="text-soft">{(l.stage === 'perdido' ? l.lostReason : l.next) || '—'}</span> },
  ]
  const tb = useTablero({ id: 'leads', filas: rows.filter((l) => service === 'todos' || l.service === service), cols, rapidas: [{ id: 'mios', label: 'Míos', test: (l) => l.stage !== 'perdido' && l.ownerIds.includes(me.id) }, { id: 'quietos', label: 'Más de 7 días sin moverse', test: (l) => l.stage !== 'perdido' && daysFromToday(l.at) < -7 }, { id: 'permiso', label: 'Falta el permiso', test: (l) => l.noConsent && l.stage !== 'perdido' }] })
  const open = rows.filter((l) => l.stage !== 'perdido')
  const suma = (l: FilaLead[]) => l.reduce((n, x) => n + x.value, 0)

  /** Con varias oportunidades hay que decir cuál es cada tarjeta. */
  const varias = (l: FilaLead) => rows.some((x) => x.orgId === l.orgId && x.id !== l.id)
  const card = (l: FilaLead) => (
    <article key={l.id} {...arrastre.tarjeta(l.id)} aria-label={l.name} className="rounded-lg border bg-card p-3 shadow-card">
      <div className="flex items-start gap-1">
        <h3 className="min-w-0 flex-1 font-sans text-sm leading-snug font-medium tracking-normal"><Link to={`/leads/${l.orgId}`} className="hover:text-primary hover:underline">{l.name}</Link></h3>
        <ActionMenu
          label={`Mover: ${l.name}`} trigger={<Button variant="ghost" size="icon-sm" className="-mt-1.5 -mr-1.5 -mb-2 text-muted-foreground"><Ellipsis size={16} /></Button>}
          items={[
            { label: 'Convertir en cliente', icon: <UserRoundCheck size={15} className="text-primary" />, onSelect: () => setWin(l) },
            { label: 'Añadir oportunidad', icon: <Plus size={15} className="text-primary" />, onSelect: () => setMas(l) },
            ...LEAD_STAGES.filter((s) => s.id !== l.stage && s.id !== 'ganado').map((s) => ({ label: `Pasar a ${s.label}`, icon: s.id === 'perdido' ? <X size={15} className="text-bad" /> : <ArrowRight size={15} className="text-muted-foreground" />, onSelect: () => to(l, s.id) })),
          ]}
        />
      </div>
      {varias(l) && <p className="text-[13px] text-soft">{l.deal.title}</p>}
      <p className="mt-1.5 flex flex-wrap items-center gap-1.5"><ServicioChip id={l.service} />{l.noConsent && <Badge tone="warn">Sin permiso</Badge>}</p>
      {l.stage === 'perdido' ? l.lostReason && <p className="mt-1.5 text-[13px] leading-snug text-soft">{l.lostReason}</p> : <p className="mt-1.5 text-[13px] leading-snug text-soft">{l.next}</p>}
      {l.stage !== 'perdido' && <Proximo soloSiHay orgId={l.orgId} className="mt-1.5" />}
      <div className="mt-2 flex items-center gap-2 text-[13px] text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">{l.value ? <span className="tnum text-sm font-semibold text-foreground">{importe(l)}</span> : `${l.origin} · ${fmtDate(l.at)}`}</span>
        <Responsables solo ids={l.ownerIds} de={l.name} onChange={(ids) => assign(l, ids)} className="-mr-1.5" />
      </div>
    </article>
  )
  const column = (s: (typeof LEAD_STAGES)[number]) => {
    const list = tb.filas.filter((l) => l.stage === s.id)
    return (
      <section key={s.id} data-etapa={s.id} aria-label={`${s.label}: ${plural(list.length, 'lead')}`} {...arrastre.columna(s.id)} className={cn('min-w-0 rounded-xl p-2', s.id === 'nuevo' ? 'bg-ok-soft/75' : 'bg-foreground/[0.045]', phone !== s.id && 'max-lg:hidden')}>
        <header className="flex flex-wrap items-baseline justify-between gap-x-2 px-1.5 pt-1 pb-2.5">
          <h2 className={cn('font-sans text-sm tracking-normal', s.id === 'nuevo' && '-my-0.5 -ml-1 rounded-md bg-ok px-2 py-0.5 text-white')}>{s.label} <span className={cn('tnum font-normal', s.id !== 'nuevo' && 'text-muted-foreground')}>{list.length}</span></h2>
          {suma(list) > 0 && <span className="tnum text-[13px] font-semibold text-soft">{fmtMoney(suma(list))}</span>}
        </header>
        <div className="space-y-2">{list.map(card)}{!list.length && <p className="px-3 py-5 text-center text-[13px] text-muted-foreground">Ningún lead</p>}</div>
      </section>
    )
  }
  const perdido = LEAD_STAGES.find((s) => s.id === 'perdido')!
  return (
    <>
      <PageHeader title="Leads" text={`Quien aún no es cliente: ${plural(cuantos(open), 'lead abierto', 'leads abiertos')}, ${fmtMoney(suma(open))} en juego. Al convertirlo pasa a «Proyectos».`} actions={<Button onClick={() => setNuevo(true)}><Plus size={16} aria-hidden />Lead nuevo</Button>} />
      <Servicios value={service} onChange={setService} count={(s) => rows.filter((l) => s === 'todos' || l.service === s).length} />
      <BarraTablero tb={tb} />
      {tb.vista === 'lista' ? <ListaTablero tb={tb} clave={(l) => l.id} abrir={(l) => go(`/leads/${l.orgId}`)} nada="Ningún lead" /> : <>
      <div role="group" aria-label="Etapa" className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
        {[...ABIERTAS, perdido].map((s) => <button key={s.id} type="button" aria-pressed={phone === s.id} onClick={() => setPhone(s.id)} className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium', phone === s.id ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{s.label} <span className="tnum font-normal">{tb.filas.filter((l) => l.stage === s.id).length}</span></button>)}
      </div>
      <div className="lg:-m-1 lg:overflow-x-auto lg:p-1">
        <div className="grid grid-cols-1 gap-3 lg:min-w-[58rem] lg:grid-cols-5 lg:items-start">
          {ABIERTAS.map(column)}
          <div className="grid grid-cols-1 gap-3">
            <section {...arrastre.columna('ganado')} aria-label="Convertir en cliente" className="grid min-h-32 place-items-center punteado rounded-xl px-4 py-5 text-center text-primary max-lg:hidden">
              <p className="text-sm"><UserRoundCheck size={20} className="mx-auto mb-1.5" aria-hidden /><strong className="block font-semibold">Convertir en cliente</strong>Suelta aquí un lead</p>
            </section>
            {column(perdido)}
          </div>
        </div>
      </div>
      </>}
      {nuevo && <NuevoLead service={service === 'todos' ? 'taller' : service} onClose={() => setNuevo(false)} />}
      {win && <ConvertirDialog org={win.org} deal={win.deal} onClose={() => setWin(null)} />}
      {mas && <ServicioDialog org={mas.org} onSave={(p) => add(mas, p)} onClose={() => setMas(null)} />}
      {lost && <PerdidoServicio deal={lost.deal} onSave={(r) => move(lost, 'perdido', r)} onClose={() => setLost(null)} />}
    </>
  )
}
