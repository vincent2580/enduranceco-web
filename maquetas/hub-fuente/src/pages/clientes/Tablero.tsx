import { ArrowRight, Check, Ellipsis, Pencil, X } from 'lucide-react'
import { type HTMLAttributes, useState } from 'react'
import { useNavigate } from 'react-router'
import { Avatar, OrgLink, PersonChip } from '@/components/shared'
import { Proximo } from '@/components/acciones/Lista'
import { BarraTablero, type Col, FaseTablero, ListaTablero, useArrastre, useTablero } from '@/components/tablero'
import { ActionMenu, Button } from '@/components/ui'
import { say, toDay } from '@/data/build'
import type { Deal, StageId } from '@/data/types'
import { STAGES } from '@/lib/constants'
import { daysFromToday, fmtDate, fmtMoney, plural } from '@/lib/format'
import { orgOf, personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { NegocioDialog, PerdidoDialog } from './Dialogos'
import { isClosed, total } from './extra-data'

/** Tarjeta de un negocio. Se arrastra en escritorio; en cualquier pantalla se mueve con su menú. */
function Negocio({ deal: d, onMove, onEdit, arrastre }: { deal: Deal; onMove: (stage: StageId) => void; onEdit: () => void; arrastre: HTMLAttributes<HTMLElement> }) {
  const { ds } = useHub()
  const owner = personOf(ds, d.ownerId)!
  const closed = isClosed(d)
  const late = !closed && daysFromToday(d.closeDate) < 0
  return (
    <article
      {...arrastre}
      aria-label={d.title}
      className="rounded-lg border bg-card p-3 shadow-card"
    >
      <div className="flex items-start gap-1">
        <h3 className="min-w-0 flex-1 font-sans text-sm leading-snug font-medium tracking-normal text-wrap">{d.title}</h3>
        <ActionMenu
          label={`Mover o editar: ${d.title}`}
          trigger={<Button variant="ghost" size="icon-sm" className="-mt-1.5 -mr-1.5 -mb-2 text-muted-foreground"><Ellipsis size={16} /></Button>}
          items={[
            ...STAGES.filter((s) => s.id !== d.stage).map((s) => ({
              label: `Pasar a ${s.label}`, onSelect: () => onMove(s.id),
              icon: s.id === 'ganado' ? <Check size={15} className="text-primary" /> : s.id === 'perdido' ? <X size={15} className="text-bad" /> : <ArrowRight size={15} className="text-muted-foreground" />,
            })),
            { label: 'Editar', icon: <Pencil size={15} className="text-muted-foreground" />, onSelect: onEdit },
          ]}
        />
      </div>
      <p className="truncate text-[13px]"><OrgLink id={d.orgId} /></p>
      {!closed && <p className="mt-1.5 text-[13px] leading-snug text-soft">{d.nextStep}</p>}
      {!closed && <Proximo soloSiHay orgId={d.orgId} dealId={d.id} className="mt-1.5" />}
      {d.stage === 'perdido' && d.lostReason && <p className="mt-1.5 text-[13px] leading-snug text-soft">{d.lostReason}</p>}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="tnum text-sm font-semibold whitespace-nowrap">{fmtMoney(d.value)}</span>
        <span className="ml-auto flex items-center gap-2">
          <span className={cn('text-xs whitespace-nowrap', late ? 'font-medium text-bad' : 'text-muted-foreground')} title={closed ? 'Fecha en que se cerró' : 'Fecha de cierre prevista'}>
          {closed ? say(toDay(new Date(d.updatedAt))) : `${late ? 'Venció' : 'Cierre'} ${say(d.closeDate)}`}
        </span>
        <Avatar person={owner} size={22} />
        </span>
      </div>
    </article>
  )
}

/** Negocios cerrados que se ven de entrada, del más reciente al más antiguo. */
const CLOSED_SHOWN = 3

/** Negocios por etapa: cuatro abiertas y, a la derecha, los cerrados. En el móvil se ve una etapa cada vez. */
export function Tablero({ ownerId }: { ownerId: string }) {
  const { ds, actions } = useHub()
  const go = useNavigate()
  const [lost, setLost] = useState<Deal | null>(null)
  const [edit, setEdit] = useState<Deal | null>(null)
  const move = (d: Deal, stage: StageId) => (stage === 'perdido' && d.stage !== 'perdido' ? setLost(d) : stage !== d.stage && actions.moveDeal(d.id, stage))
  const arrastre = useArrastre((id, stage) => { const d = ds.deals.find((x) => x.id === id); if (d) move(d, stage as StageId) })
  const label = (id: StageId) => STAGES.find((s) => s.id === id)!.label
  const cols: Col<Deal>[] = [
    { id: 'titulo', label: 'Oportunidad', tipo: 'texto', valor: (d) => d.title, ver: (d) => <span className="font-medium">{d.title}</span> },
    { id: 'cliente', label: 'Cliente', tipo: 'texto', valor: (d) => orgOf(ds, d.orgId)?.name, ver: (d) => <OrgLink id={d.orgId} /> },
    { id: 'etapa', label: 'Etapa', tipo: 'lista', valor: (d) => label(d.stage), orden: STAGES.map((s) => s.label), ver: (d) => <FaseTablero valor={d.stage} fases={STAGES} nombre={d.title} mover={(s) => move(d, s as StageId)} /> },
    { id: 'importe', label: 'Importe', tipo: 'num', unidad: '€', valor: (d) => d.value, ver: (d) => <b className="font-semibold">{fmtMoney(d.value)}</b>, suma: fmtMoney },
    { id: 'responsable', label: 'Responsable', tipo: 'lista', valor: (d) => personOf(ds, d.ownerId)?.name, ver: (d) => <PersonChip id={d.ownerId} /> },
    { id: 'cierre', label: 'Cierre', tipo: 'fecha', valor: (d) => (isClosed(d) ? toDay(new Date(d.updatedAt)) : d.closeDate), ver: (d) => { const late = !isClosed(d) && daysFromToday(d.closeDate) < 0; return <span className={late ? 'font-medium text-bad' : undefined}>{fmtDate(isClosed(d) ? d.updatedAt : d.closeDate)}{late && ', venció'}</span> } },
    { id: 'paso', label: 'Siguiente paso', tipo: 'texto', valor: (d) => (isClosed(d) ? d.lostReason : d.nextStep), ver: (d) => <span className="text-soft">{(isClosed(d) ? d.lostReason : d.nextStep) || '—'}</span> },
  ]
  // De partida, lo que antes se cierra; en las cerradas, lo más reciente.
  const mine = ds.deals.filter((d) => ownerId === 'todos' || d.ownerId === ownerId).sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)) || (isClosed(a) ? b.updatedAt.localeCompare(a.updatedAt) : a.closeDate.localeCompare(b.closeDate)))
  const tb = useTablero({ id: 'oportunidades', filas: mine, cols })
  const stages = STAGES.map((s) => { const deals = tb.filas.filter((d) => d.stage === s.id); return { stage: s.id, label: s.label, deals, total: total(deals) } })
  const [phone, setPhone] = useState<StageId>('nuevo')
  /** Etapas cerradas que enseñan todos sus negocios. */
  const [all, setAll] = useState<StageId[]>([])

  const isLong = (s: (typeof stages)[number]) => (s.stage === 'ganado' || s.stage === 'perdido') && s.deals.length > CLOSED_SHOWN + 1 && !all.includes(s.stage)
  const column = (s: (typeof stages)[number]) => (
    <section
      key={s.stage}
      data-etapa={s.stage}
      aria-label={`${s.label}: ${plural(s.deals.length, 'oportunidad', 'oportunidades')}, ${fmtMoney(s.total)}`}
      {...arrastre.columna(s.stage)}
      className={cn('min-w-0 rounded-xl bg-foreground/[0.045] p-2', phone !== s.stage && 'max-lg:hidden')}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-2 px-1.5 pt-1 pb-2.5">
        <h2 className={cn('font-sans text-sm tracking-normal', s.stage === 'ganado' && 'text-primary')}>{s.label} <span className="tnum font-normal text-muted-foreground">{s.deals.length}</span></h2>
        <span className={cn('tnum text-[13px] font-semibold whitespace-nowrap', s.stage === 'ganado' ? 'text-primary' : 'text-soft')}>{fmtMoney(s.total)}</span>
      </header>
      <div className="space-y-2">
        {(isLong(s) ? s.deals.slice(0, CLOSED_SHOWN) : s.deals).map((d) => <Negocio key={d.id} deal={d} arrastre={arrastre.tarjeta(d.id)} onMove={(to) => move(d, to)} onEdit={() => setEdit(d)} />)}
        {isLong(s) && <button type="button" onClick={() => setAll([...all, s.stage])} className="h-9 w-full rounded-lg text-[13px] font-medium text-soft hover:bg-card">Ver los {s.deals.length}</button>}
        {s.deals.length === 0 && <p className="rounded-lg border border-dashed border-input px-3 py-5 text-center text-[13px] text-muted-foreground">Ninguna oportunidad</p>}
      </div>
    </section>
  )

  return (
    <>
      <BarraTablero tb={tb} />
      {tb.vista === 'lista' ? <ListaTablero tb={tb} clave={(d) => d.id} abrir={(d) => go(`/clientes/${d.orgId}`)} /> : <>
      <div role="group" aria-label="Etapa" className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
        {stages.map((s) => (
          <button key={s.stage} type="button" aria-pressed={phone === s.stage} onClick={() => setPhone(s.stage)} className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium', phone === s.stage ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card text-soft')}>
            {s.label} <span className="tnum font-normal">{s.deals.length}</span>
          </button>
        ))}
      </div>
      <div className="lg:-m-1 lg:overflow-x-auto lg:p-1">
      <div className="grid grid-cols-1 gap-3 lg:min-w-[58rem] lg:grid-cols-5 lg:items-start">
        {stages.slice(0, 4).map(column)}
        <div className="grid grid-cols-1 gap-3">{stages.slice(4).map(column)}</div>
      </div>
      </div>
      </>}
      {lost && <PerdidoDialog deal={lost} onClose={() => setLost(null)} />}
      {edit && <NegocioDialog deal={edit} onClose={() => setEdit(null)} />}
    </>
  )
}
