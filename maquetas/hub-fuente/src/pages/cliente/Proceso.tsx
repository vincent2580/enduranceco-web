import { Ban, Check, Pencil, Plus } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Card } from '@/components/ui'
import { extra } from '@/data/ficha'
import { leadStageLabel } from '@/data/leads'
import type { Deal, Org, StageId } from '@/data/types'
import { STAGES, stageLabel } from '@/lib/constants'
import { flecha } from '@/lib/flecha'
import { daysFromToday, fmtDate, fmtDay, fmtMoney, plural } from '@/lib/format'
import { orgDeals } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { isClosed } from '../clientes/extra-data'
import { PerdidoServicio, ServicioDialog } from './Dialogos'

/** Alto de cada etapa: h-13. */
const ALTO = 52

/** Franja de arriba: los negocios del cliente y en qué etapa está el elegido. */
export function Proceso({ org }: { org: Org }) {
  const { ds, actions } = useHub()
  const { lead } = extra(org)
  /** En la ficha de cliente, «Ganado» se llama «Cerrado». En la de un lead, las etapas son las de una venta a una persona. */
  const label = (id: StageId) => (lead ? leadStageLabel(id) : id === 'ganado' ? 'Cerrado' : stageLabel(id))
  const STEPS = STAGES.filter((s) => s.id !== 'perdido').map((s) => ({ ...s, label: label(s.id) }))
  const own = extra(org).fichaDeals ?? []
  const deals = [...orgDeals(ds, org.id), ...own].sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)) || b.updatedAt.localeCompare(a.updatedAt))
  // Se recuerda el negocio aunque cambie el orden al cerrarlo.
  const [dealId, setDealId] = useState(deals[0]?.id)
  const [dialog, setDialog] = useState<'editar' | 'perdido' | 'nuevo' | null>(null)
  const d = deals.find((x) => x.id === dealId) ?? deals[0]
  const at = STEPS.findIndex((s) => s.id === d?.stage)
  const days = d ? -daysFromToday(d.updatedAt) : 0
  /** Los servicios añadidos en la ficha se guardan en la organización; los demás, en el negocio. */
  const change = (x: Deal, p: Partial<Deal>, msg: string) => {
    const q = { ...p, updatedAt: new Date().toISOString() }
    if (own.some((o) => o.id === x.id)) actions.updateRecord('org', org.id, { fichaDeals: own.map((o) => (o.id === x.id ? { ...o, ...q } : o)) }, msg)
    else if (p.stage && Object.keys(p).length === 1) actions.moveDeal(x.id, p.stage)
    else actions.updateRecord('deal', x.id, q, msg)
  }
  const move = (stage: StageId) => d && change(d, { stage }, `«${d.title}» en ${label(stage)}`)
  // En el móvil no caben las cinco etapas: la actual se trae a la vista.
  const steps = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = steps.current
    const now = el?.children[at] as HTMLElement | undefined
    if (el && now) el.scrollLeft = now.offsetLeft - el.offsetLeft - (el.clientWidth - now.offsetWidth) / 2
  }, [at, d?.id])
  // Las cinco etapas miden lo mismo: con el ancho de una se dibujan todas las flechas.
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const li = steps.current?.firstElementChild as HTMLElement | null | undefined
    if (!li) return
    const fit = () => setW(li.getBoundingClientRect().width)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(li)
    return () => ro.disconnect()
  }, [!d])
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div role="group" aria-label={lead ? 'Infoproducto' : 'Negocios'} className="flex min-w-0 flex-1 basis-72 gap-2 overflow-x-auto p-0.5">
          {deals.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === d.id} onClick={() => setDealId(x.id)} className={cn('max-w-64 min-w-44 rounded-lg border px-3 py-2 text-left', x.id === d.id ? 'border-primary bg-primary-soft ring-1 ring-primary' : 'border-dashed hover:bg-muted')}>
              <span className="block truncate text-sm font-medium">{x.title}</span>
              <span className="tnum block text-[13px] text-muted-foreground">{!lead && <>{fmtMoney(x.value)} · </>}<span className={x.stage === 'perdido' ? 'text-bad' : x.stage === 'ganado' ? 'text-primary' : undefined}>{label(x.stage)}</span></span>
            </button>
          ))}
          {!lead && <button type="button" onClick={() => setDialog('nuevo')} className="flex min-w-36 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 py-2 text-sm font-medium text-primary hover:bg-primary-soft"><Plus size={15} aria-hidden />Nuevo servicio</button>}
        </div>
        <div className="flex gap-2 max-sm:w-full max-sm:[&>button]:flex-1 max-sm:[&>button]:px-2">
          {d && <Button variant="outline" size="icon" title={lead ? 'Cambiar el siguiente paso' : 'Editar el servicio'} aria-label={lead ? 'Cambiar el siguiente paso' : 'Editar el servicio'} onClick={() => setDialog('editar')} className="max-sm:!flex-none"><Pencil size={15} aria-hidden /></Button>}
          {d && d.stage !== 'ganado' && <Button onClick={() => move('ganado')}><Check size={16} strokeWidth={2.5} aria-hidden />{label('ganado')}</Button>}
          {d && d.stage !== 'perdido' && <Button variant="danger" onClick={() => setDialog('perdido')}><Ban size={16} aria-hidden />Perdido</Button>}
        </div>
      </div>
      {d && (
        <>
          <ol ref={steps} className="mt-4 flex gap-1 overflow-x-auto [scrollbar-width:none]">
            {STEPS.map((s, i) => {
              const done = at >= 0 && (i < at || d.stage === 'ganado')
              const now = i === at && !done
              const closed = done && s.id === 'ganado'
              return (
                <li key={s.id} className="min-w-32 flex-1">
                  <button type="button" aria-current={i === at ? 'step' : undefined} title={i === at ? undefined : `Pasar a ${s.label}`} onClick={() => move(s.id)} style={{ clipPath: w ? flecha(w, ALTO, i === 0, i === STEPS.length - 1) : undefined }} className={cn('block h-13 w-full px-6 text-left -outline-offset-4 transition-colors', now ? 'bg-sidebar text-sidebar-foreground' : closed ? 'bg-primary text-primary-foreground' : done ? 'bg-primary-soft text-primary' : 'bg-muted text-soft hover:bg-border')}>
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold">{done && <Check size={13} strokeWidth={3} aria-hidden />}<span className="truncate">{s.label}</span></span>
                    <span className={cn('tnum block text-xs', now && 'text-signal')}>{now ? (days > 0 ? plural(days, 'día') : 'desde hoy') : done ? 'hecha' : 'pendiente'}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className="mt-3 text-[13px] text-soft">
            {d.stage === 'perdido' ? <>Perdido el {fmtDate(d.updatedAt)}. {d.lostReason}. Para reabrirlo, elige una etapa.</> : d.stage === 'ganado' ? <>{label('ganado')} el {fmtDate(d.updatedAt)}.</> : <><span className="font-medium text-foreground">Siguiente paso:</span> {d.nextStep}.{!lead && <> Cierre previsto: {fmtDay(d.closeDate)}.</>}</>}
          </p>
        </>
      )}
      {d && dialog === 'editar' && <ServicioDialog org={org} deal={d} onSave={(p) => change(d, p, lead ? 'Siguiente paso guardado' : 'Servicio actualizado')} onClose={() => setDialog(null)} />}
      {dialog === 'nuevo' && <ServicioDialog org={org} onSave={(p) => { const n = { ...p, id: `servicio-${Date.now().toString(36)}`, orgId: org.id, stage: 'nuevo', updatedAt: new Date().toISOString(), source: { kind: 'manual', label: 'añadido en la ficha' } } as Deal; actions.updateRecord('org', org.id, { fichaDeals: [...own, n] }, `Servicio «${n.title}» añadido`); setDealId(n.id) }} onClose={() => setDialog(null)} />}
      {d && dialog === 'perdido' && <PerdidoServicio deal={d} onSave={(lostReason) => change(d, { stage: 'perdido', lostReason }, 'Servicio en «Perdido»')} onClose={() => setDialog(null)} />}
    </Card>
  )
}
