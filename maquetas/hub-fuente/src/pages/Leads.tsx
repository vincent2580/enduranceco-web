import { ArrowRight, Ellipsis, Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar, PageHeader, PersonChip } from '@/components/shared'
import { BarraTablero, type Col, FaseTablero, ListaTablero, useArrastre, useTablero } from '@/components/tablero'
import { Proximo } from '@/components/acciones/Lista'
import { ActionMenu, Badge, Button, Dialog, Input } from '@/components/ui'
import { LEAD_STAGES, originOf, stageOf } from '@/data/leads'
import type { Lead, LeadStage } from '@/data/trafico'
import { toDay } from '@/data/build'
import { fmtDate, plural } from '@/lib/format'
import { personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'
import { ownerIndex } from './Lead'
import { Campo, Select } from './slack/campos'
import { useOwners } from './trafico/util'

function NuevoLead({ product, onClose }: { product: string; onClose: () => void }) {
  const t = useTrafico()
  const [f, setF] = useState({ name: '', email: '', phone: '' })
  const [prod, setProd] = useState(product)
  const [consent, setConsent] = useState(false)
  const save = (e: FormEvent) => {
    e.preventDefault()
    t.addManual({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), product: prod, consent })
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Lead nuevo" text="Es una demo: no escribas datos reales.">
      <form onSubmit={save}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Campo label="Nombre" className="sm:col-span-2"><Input autoFocus required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
          <Campo label="Correo"><Input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Campo>
          <Campo label="Teléfono"><Input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Campo>
          <Campo label="Infoproducto" className="sm:col-span-2"><Select value={prod} onChange={setProd} options={t.products.map((p) => ({ value: p.id, label: p.name }))} /></Campo>
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="size-5 accent-primary" />Ha dado permiso para recibir ofertas</label>
        <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!f.name.trim() || !f.email.trim()}>Añadir lead</Button></div>
      </form>
    </Dialog>
  )
}
function NuevoProducto({ onAdded, onClose }: { onAdded: (id: string) => void; onClose: () => void }) {
  const t = useTrafico()
  const [name, setName] = useState('')
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Infoproducto nuevo" text="Tendrá sus propios leads, con las mismas etapas.">
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); onAdded(t.addProduct(name.trim())); onClose() }}>
        <Campo label="Nombre"><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Plantillas para vender" /></Campo>
        <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!name.trim()}>Añadir</Button></div>
      </form>
    </Dialog>
  )
}

/** Personas interesadas en el curso y en los demás infoproductos, por etapa. */
export default function Leads() {
  const { ds, me } = useHub()
  const t = useTrafico()
  const owners = useOwners()
  const [product, setProduct] = useState('todos')
  const [phone, setPhone] = useState<LeadStage>('nuevo')
  const go = useNavigate()
  const [dialog, setDialog] = useState<'lead' | 'producto' | null>(null)
  const all = t.leads.filter((l) => l.product)
  const move = (l: Lead, s: LeadStage) => { if (stageOf(l) !== s) t.moveLead(l.id, s, me.id) }
  const arrastre = useArrastre((id, s) => { const l = t.leads.find((x) => x.id === id); if (l) move(l, s as LeadStage) })
  const ownerOf = (l: Lead) => personOf(ds, l.ficha?.ownerId as string) ?? owners[ownerIndex(l.id)]
  const etapa = (l: Lead) => LEAD_STAGES.find((s) => s.id === stageOf(l))!.label
  const cols: Col<Lead>[] = [
    { id: 'nombre', label: 'Nombre', tipo: 'texto', valor: (l) => l.name, ver: (l) => <Link to={`/leads/${l.id}`} className="font-medium hover:text-primary hover:underline">{l.name}</Link> },
    { id: 'producto', label: 'Infoproducto', tipo: 'lista', valor: (l) => t.products.find((p) => p.id === l.product)?.name },
    { id: 'etapa', label: 'Etapa', tipo: 'lista', valor: etapa, orden: LEAD_STAGES.map((s) => s.label), ver: (l) => <FaseTablero valor={stageOf(l)} fases={LEAD_STAGES} nombre={l.name} mover={(s) => move(l, s as LeadStage)} /> },
    { id: 'origen', label: 'Origen', tipo: 'lista', valor: originOf },
    { id: 'entrada', label: 'Entró', tipo: 'fecha', valor: (l) => toDay(new Date(l.at)), ver: (l) => fmtDate(l.at) },
    { id: 'permiso', label: 'Permiso', tipo: 'lista', valor: (l) => (l.consent ? 'Con permiso' : 'Sin permiso'), ver: (l) => (l.consent ? 'Con permiso' : <Badge tone="warn">Sin permiso</Badge>) },
    { id: 'responsable', label: 'Responsable', tipo: 'lista', valor: (l) => ownerOf(l).name, ver: (l) => <PersonChip id={ownerOf(l).id} /> },
  ]
  const tb = useTablero({ id: 'leads', filas: all.filter((l) => product === 'todos' || l.product === product), cols })
  const rows = tb.filas
  const chip = (on: boolean) => cn('h-9 rounded-full border px-3.5 text-sm', on ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-input text-soft hover:bg-card')

  const card = (l: Lead) => {
    const owner = ownerOf(l)
    return (
      <article key={l.id} {...arrastre.tarjeta(l.id)} className="rounded-lg border bg-card p-3 shadow-card">
        <div className="flex items-start gap-1">
          <h3 className="min-w-0 flex-1 font-sans text-sm leading-snug font-medium tracking-normal"><Link to={`/leads/${l.id}`} className="hover:text-primary hover:underline">{l.name}</Link></h3>
          <ActionMenu label={`Mover: ${l.name}`} trigger={<Button variant="ghost" size="icon-sm" className="-mt-1.5 -mr-1.5 -mb-2 text-muted-foreground"><Ellipsis size={16} /></Button>} items={LEAD_STAGES.filter((s) => s.id !== stageOf(l)).map((s) => ({ label: `Pasar a ${s.label}`, icon: <ArrowRight size={15} className="text-muted-foreground" />, onSelect: () => move(l, s.id) }))} />
        </div>
        {product === 'todos' && <p className="truncate text-[13px] text-soft">{t.products.find((p) => p.id === l.product)?.name}</p>}
        {!l.consent && <Badge tone="warn" className="mt-1.5">Sin permiso</Badge>}
        <Proximo soloSiHay orgId={l.id} className="mt-1.5" />
        <div className="mt-2 flex items-center gap-2 text-[13px] text-muted-foreground"><span className="min-w-0 flex-1 truncate">{originOf(l)} · {fmtDate(l.at)}</span><Avatar person={owner} size={22} /></div>
      </article>
    )
  }
  const column = (s: (typeof LEAD_STAGES)[number]) => {
    const list = rows.filter((l) => stageOf(l) === s.id)
    return (
      <section key={s.id} data-etapa={s.id} aria-label={`${s.label}: ${plural(list.length, 'lead')}`} {...arrastre.columna(s.id)} className={cn('min-w-0 rounded-xl bg-foreground/[0.045] p-2', phone !== s.id && 'max-lg:hidden')}>
        <h2 className={cn('px-1.5 pt-1 pb-2.5 font-sans text-sm tracking-normal', s.id === 'ganado' && 'text-primary')}>{s.label} <span className="tnum font-normal text-muted-foreground">{list.length}</span></h2>
        <div className="space-y-2">{list.map(card)}{!list.length && <p className="rounded-lg border border-dashed border-input px-3 py-5 text-center text-[13px] text-muted-foreground">Ningún lead</p>}</div>
      </section>
    )
  }
  return (
    <>
      <PageHeader title="Leads" text="Personas interesadas en vuestros infoproductos. Quien descarga el ebook y quiere vender mejor entra solo." actions={<Button onClick={() => setDialog('lead')}><Plus size={16} aria-hidden />Lead nuevo</Button>} />
      <div role="group" aria-label="Infoproducto" className="mb-4 flex flex-wrap gap-2">
        {[{ id: 'todos', name: 'Todos' }, ...t.products].map((p) => <button key={p.id} type="button" aria-pressed={product === p.id} onClick={() => setProduct(p.id)} className={chip(product === p.id)}>{p.name} <span className="tnum font-normal opacity-80">{p.id === 'todos' ? all.length : all.filter((l) => l.product === p.id).length}</span></button>)}
        <button type="button" onClick={() => setDialog('producto')} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-input px-3.5 text-sm text-primary hover:bg-card"><Plus size={14} aria-hidden />Infoproducto</button>
      </div>
      <BarraTablero tb={tb} />
      {tb.vista === 'lista' ? <ListaTablero tb={tb} clave={(l) => l.id} abrir={(l) => go(`/leads/${l.id}`)} nada="Ningún lead" /> : <>
      <div role="group" aria-label="Etapa" className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
        {LEAD_STAGES.map((s) => <button key={s.id} type="button" aria-pressed={phone === s.id} onClick={() => setPhone(s.id)} className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium', phone === s.id ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card text-soft')}>{s.label} <span className="tnum font-normal">{rows.filter((l) => stageOf(l) === s.id).length}</span></button>)}
      </div>
      <div className="lg:-m-1 lg:overflow-x-auto lg:p-1">
        <div className="grid grid-cols-1 gap-3 lg:min-w-[58rem] lg:grid-cols-5 lg:items-start">
          {LEAD_STAGES.slice(0, 4).map(column)}
          <div className="grid grid-cols-1 gap-3">{LEAD_STAGES.slice(4).map(column)}</div>
        </div>
      </div>
      </>}
      {dialog === 'lead' && <NuevoLead product={product === 'todos' ? t.products[0].id : product} onClose={() => setDialog(null)} />}
      {dialog === 'producto' && <NuevoProducto onAdded={setProduct} onClose={() => setDialog(null)} />}
    </>
  )
}
