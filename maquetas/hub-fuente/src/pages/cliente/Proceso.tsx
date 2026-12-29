import { Ban, Check, Pencil, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Proximo } from '@/components/acciones/Lista'
import { Button, Card } from '@/components/ui'
import { ConvertirDialog } from '@/components/convertir'
import { extra } from '@/data/ficha'
import { servicio } from '@/data/servicios'
import { leadStageLabel } from '@/data/leads'
import type { Deal, Org, StageId } from '@/data/types'
import { STAGES, stageLabel } from '@/lib/constants'
import { daysFromToday, fmtDate, fmtDay, fmtMoney, plural } from '@/lib/format'
import { isClient, orgDeals, ownersOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { isClosed } from '../clientes/extra-data'
import { PerdidoServicio, ServicioDialog } from './Dialogos'

/** Flecha de una etapa, como en el CRM de Synapsis: 14 px de punta. La primera empieza recta y la última acaba recta. */
const flecha = (first: boolean, last: boolean) =>
  `polygon(0 0, ${last ? '100% 0, 100% 100%' : 'calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%'}, 0 100%${first ? '' : ', 14px 50%'})`

/** Franja de arriba: las oportunidades del cliente y en qué etapa está la elegida. */
export function Proceso({ org }: { org: Org }) {
  const { ds, actions } = useHub()
  const { lead } = extra(org)
  const client = !lead && isClient(ds, org.id)
  /** Ganar la oportunidad de un lead lo convierte en cliente. */
  const label = (id: StageId) => (id === 'ganado' ? (client ? 'Ganado' : 'Convertido') : lead ? leadStageLabel(id) : stageLabel(id))
  const STEPS = STAGES.filter((s) => s.id !== 'perdido').map((s) => ({ ...s, label: label(s.id) }))
  const own = extra(org).fichaDeals ?? []
  const deals = [...orgDeals(ds, org.id), ...own].sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)) || b.updatedAt.localeCompare(a.updatedAt))
  // Se recuerda el negocio aunque cambie el orden al cerrarlo.
  const [dealId, setDealId] = useState(deals[0]?.id)
  const [dialog, setDialog] = useState<'editar' | 'perdido' | 'nuevo' | 'ganado' | null>(null)
  const d = deals.find((x) => x.id === dealId) ?? deals[0]
  /** Lo primero que pidió un lead: sus datos están en la columna izquierda. */
  const base = !!lead && d?.id === `d-${lead.id}`
  const at = STEPS.findIndex((s) => s.id === d?.stage)
  const days = d ? -daysFromToday(d.updatedAt) : 0
  /** Los servicios añadidos en la ficha se guardan en la organización; los demás, en el negocio. */
  const change = (x: Deal, p: Partial<Deal>, msg: string) => {
    // Editar una ya cerrada no cambia el día en que se cerró.
    const q = { ...p, ...(!isClosed(x) || p.stage ? { updatedAt: new Date().toISOString() } : {}) }
    if (own.some((o) => o.id === x.id)) actions.updateRecord('org', org.id, { fichaDeals: own.map((o) => (o.id === x.id ? { ...o, ...q } : o)) }, msg)
    else if (p.stage && Object.keys(p).length === 1) actions.moveDeal(x.id, p.stage)
    else actions.updateRecord('deal', x.id, q, msg)
  }
  const move = (stage: StageId) => d && (stage === 'ganado' && d.stage !== 'ganado' ? setDialog('ganado') : change(d, { stage }, `«${d.title}» en ${label(stage)}`))
  // En el móvil no caben las cinco etapas: la actual se trae a la vista.
  const steps = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = steps.current
    const now = el?.children[at] as HTMLElement | undefined
    if (el && now) el.scrollLeft = now.offsetLeft - el.offsetLeft - (el.clientWidth - now.offsetWidth) / 2
  }, [at, d?.id])
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div role="group" aria-label="Oportunidades" className="flex min-w-0 flex-1 basis-72 gap-2 overflow-x-auto p-0.5">
          {deals.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === d.id} onClick={() => setDealId(x.id)} className={cn('max-w-64 min-w-44 rounded-lg border px-3 py-2 text-left', x.id === d.id ? 'border-primary bg-primary-soft ring-1 ring-primary' : 'border-dashed hover:bg-muted')}>
              <span className="block truncate text-sm font-medium">{x.title}</span>
              <span className="tnum block text-[13px] text-muted-foreground">{servicio(x.service)}{x.value > 0 && <>, {fmtMoney(x.value)}</>} · <span className={x.stage === 'perdido' ? 'text-bad' : x.stage === 'ganado' ? 'text-primary' : undefined}>{label(x.stage)}</span></span>
            </button>
          ))}
          <button type="button" onClick={() => setDialog('nuevo')} className="flex min-w-36 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 py-2 text-sm font-medium text-primary hover:bg-primary-soft"><Plus size={15} aria-hidden />Nueva oportunidad</button>
        </div>
        <div className="flex gap-2 max-sm:w-full max-sm:[&>button]:flex-1 max-sm:[&>button]:px-2">
          {d && <Button variant="outline" size="icon" title={base ? 'Cambiar el siguiente paso' : 'Editar la oportunidad'} aria-label={base ? 'Cambiar el siguiente paso' : 'Editar la oportunidad'} onClick={() => setDialog('editar')} className="max-sm:!flex-none"><Pencil size={15} aria-hidden /></Button>}
          {d && d.stage !== 'ganado' && <Button onClick={() => move('ganado')}><Check size={16} strokeWidth={2.5} aria-hidden />{client ? 'Ganado' : 'Convertir en cliente'}</Button>}
          {d && d.stage !== 'perdido' && <Button variant="danger" onClick={() => setDialog('perdido')}><Ban size={16} aria-hidden />Perdido</Button>}
        </div>
      </div>
      {d && (
        <>
          <ol ref={steps} className="mt-4 flex overflow-x-auto [scrollbar-width:none]">
            {STEPS.map((s, i) => {
              const done = at >= 0 && (i < at || d.stage === 'ganado')
              const now = i === at && !done
              const closed = done && s.id === 'ganado'
              return (
                <li key={s.id} className="-mr-[9px] min-w-36 flex-1 last:mr-0">
                  <button type="button" aria-current={i === at ? 'step' : undefined} title={i === at ? undefined : `Pasar a ${s.label}`} onClick={() => move(s.id)} style={{ clipPath: flecha(i === 0, i === STEPS.length - 1) }} className={cn('block h-[58px] w-full pr-5 text-left -outline-offset-4 transition-colors', i ? 'pl-[25px]' : 'pl-4', now || closed ? 'bg-primary text-primary-foreground' : done ? 'bg-primary-soft text-primary' : 'bg-muted text-soft hover:bg-border')}>
                    <span className="flex items-center gap-1.5 font-heading text-[14.5px] leading-snug font-semibold">{done && <Check size={14} strokeWidth={2.5} className="shrink-0" aria-hidden />}<span className="truncate">{s.label}</span></span>
                    <span className={cn('tnum block truncate text-[13px]', now && 'font-semibold text-primary-soft', !now && !closed && 'text-soft')}>{now ? (days > 0 ? plural(days, 'día') : 'Desde hoy') : done ? 'Hecha' : 'Sin empezar'}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-[13px] text-soft">
            {d.stage === 'perdido' ? <>Perdido el {fmtDate(d.updatedAt)}. {d.lostReason}. Para reabrirlo, elige una etapa.</> : d.stage === 'ganado' ? <>{label('ganado')} el {fmtDate(d.updatedAt)}.</> : <><span className="font-medium text-foreground">Siguiente paso:</span> {d.nextStep}.{!base && <> Cierre previsto: {fmtDay(d.closeDate)}.</>}</>}
          </p>
          {!isClosed(d) && <Proximo orgId={org.id} dealId={lead ? undefined : d.id} />}
          </div>
        </>
      )}
      {d && dialog === 'editar' && <ServicioDialog org={org} deal={d} onSave={(p) => change(d, p, base ? 'Siguiente paso guardado' : 'Oportunidad actualizada')} onClose={() => setDialog(null)} />}
      {dialog === 'nuevo' && <ServicioDialog org={org} onSave={(p) => { const n = { ...p, id: `servicio-${Date.now().toString(36)}`, orgId: org.id, stage: 'nuevo', ownerId: ownersOf(org)[0], ownerIds: ownersOf(org), updatedAt: new Date().toISOString(), source: { kind: 'manual', label: 'añadido en la ficha' } } as Deal; actions.updateRecord('org', org.id, { fichaDeals: [...own, n] }, `Oportunidad «${n.title}» añadida`); setDealId(n.id) }} onClose={() => setDialog(null)} />}
      {d && dialog === 'ganado' && <ConvertirDialog org={org} deal={d} yaCliente={client} onClose={() => setDialog(null)} />}
      {d && dialog === 'perdido' && <PerdidoServicio deal={d} onSave={(lostReason) => change(d, { stage: 'perdido', lostReason }, 'Oportunidad en «Perdido»')} onClose={() => setDialog(null)} />}
    </Card>
  )
}
