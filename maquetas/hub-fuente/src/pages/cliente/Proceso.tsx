import { Ban, Check, ChevronDown, Mail, Pencil, Phone, Trophy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ActionMenu, Button, Card } from '@/components/ui'
import type { Org } from '@/data/types'
import { STAGES, stageLabel } from '@/lib/constants'
import { daysFromToday, fmtDate, fmtDay, fmtMoney, plural } from '@/lib/format'
import { orgDeals } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { NegocioDialog, PerdidoDialog } from '../clientes/Dialogos'
import { isClosed } from '../clientes/extra-data'

const STEPS = STAGES.filter((s) => s.id !== 'perdido')
const arrow = (first: boolean, last: boolean) => `polygon(0 0, ${last ? '100% 0, 100% 100%' : 'calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%'}, 0 100%${first ? '' : ', 12px 50%'})`

/** Franja de arriba: los negocios del cliente y en qué etapa está el elegido. */
export function Proceso({ org, onMail, onCall }: { org: Org; onMail: () => void; onCall: () => void }) {
  const { ds, actions } = useHub()
  const deals = orgDeals(ds, org.id).sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)) || b.updatedAt.localeCompare(a.updatedAt))
  // Se recuerda el negocio aunque cambie el orden al cerrarlo.
  const [dealId, setDealId] = useState(deals[0]?.id)
  const [dialog, setDialog] = useState<'editar' | 'perdido' | null>(null)
  const d = deals.find((x) => x.id === dealId) ?? deals[0]
  const at = STEPS.findIndex((s) => s.id === d?.stage)
  const days = d ? -daysFromToday(d.updatedAt) : 0
  // En el móvil no caben las cinco etapas: la actual se trae a la vista.
  const steps = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = steps.current
    const now = el?.children[at] as HTMLElement | undefined
    if (el && now) el.scrollLeft = now.offsetLeft - el.offsetLeft - (el.clientWidth - now.offsetWidth) / 2
  }, [at, d?.id])
  const items = [
    ...(d ? [{ label: 'Editar el negocio', icon: <Pencil size={15} aria-hidden />, onSelect: () => setDialog('editar') }] : []),
    { label: 'Preparar correo', icon: <Mail size={15} aria-hidden />, onSelect: onMail },
    { label: 'Apuntar una llamada', icon: <Phone size={15} aria-hidden />, onSelect: onCall },
  ]
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div role="group" aria-label="Negocios" className="flex min-w-0 flex-1 basis-72 gap-2 overflow-x-auto p-0.5">
          {deals.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === d.id} onClick={() => setDealId(x.id)} className={cn('max-w-64 min-w-44 rounded-lg border px-3 py-2 text-left', x.id === d.id ? 'border-primary bg-primary-soft ring-1 ring-primary' : 'border-dashed hover:bg-muted')}>
              <span className="block truncate text-sm font-medium">{x.title}</span>
              <span className="tnum block text-[13px] text-muted-foreground">{fmtMoney(x.value)} · <span className={x.stage === 'perdido' ? 'text-bad' : x.stage === 'ganado' ? 'text-ok' : undefined}>{stageLabel(x.stage)}</span></span>
            </button>
          ))}
          {!deals.length && <p className="text-sm text-muted-foreground">Sin negocios todavía.</p>}
        </div>
        <div className="flex gap-2 max-sm:w-full max-sm:[&>button]:flex-1 max-sm:[&>button]:px-2">
          {d && d.stage !== 'ganado' && <Button onClick={() => actions.moveDeal(d.id, 'ganado')} className="bg-ok text-white hover:bg-ok/90"><Trophy size={16} aria-hidden />Ganado</Button>}
          {d && d.stage !== 'perdido' && <Button variant="danger" onClick={() => setDialog('perdido')}><Ban size={16} aria-hidden />Perdido</Button>}
          <ActionMenu label="Acciones" items={items} trigger={<Button>Acciones<ChevronDown size={15} aria-hidden /></Button>} />
        </div>
      </div>
      {d && (
        <>
          <ol ref={steps} className="mt-4 flex gap-1 overflow-x-auto [scrollbar-width:none]">
            {STEPS.map((s, i) => {
              const done = at >= 0 && (i < at || d.stage === 'ganado')
              const now = i === at && !done
              return (
                <li key={s.id} className="min-w-32 flex-1">
                  <button type="button" aria-current={i === at ? 'step' : undefined} title={i === at ? undefined : `Pasar a ${s.label}`} onClick={() => actions.moveDeal(d.id, s.id)} style={{ clipPath: arrow(i === 0, i === STEPS.length - 1) }} className={cn('block h-13 w-full px-5 text-left transition-colors', now ? 'bg-sidebar text-sidebar-foreground' : done ? 'bg-primary-soft text-primary' : 'bg-muted text-soft hover:bg-border')}>
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold">{done && <Check size={13} strokeWidth={3} aria-hidden />}<span className="truncate">{s.label}</span></span>
                    <span className={cn('tnum block text-xs', now && 'text-signal')}>{now ? (days > 0 ? plural(days, 'día') : 'desde hoy') : done ? 'hecha' : 'pendiente'}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className="mt-3 text-[13px] text-soft">
            {d.stage === 'perdido' ? <>Perdido el {fmtDate(d.updatedAt)}. {d.lostReason}. Para reabrirlo, elige una etapa.</> : d.stage === 'ganado' ? <>Ganado el {fmtDate(d.updatedAt)}.</> : <><span className="font-medium text-foreground">Siguiente paso:</span> {d.nextStep}. Cierre previsto: {fmtDay(d.closeDate)}.</>}
          </p>
        </>
      )}
      {d && dialog === 'editar' && <NegocioDialog deal={d} onClose={() => setDialog(null)} />}
      {d && dialog === 'perdido' && <PerdidoDialog deal={d} onClose={() => setDialog(null)} />}
    </Card>
  )
}
