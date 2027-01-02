import { ArrowRight, Compass } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui'
import { plural } from '@/lib/format'
import { useHub } from '@/state/hub'

/** Las decisiones que esperan, lo primero de «Hoy». Con `contestar`, la más antigua se responde sin salir de aquí. */
export function Decidir({ contestar }: { contestar: boolean }) {
  const { ds, actions } = useHub()
  const d = ds.decisions[0], n = ds.decisions.length
  if (!d) return null
  if (!contestar)
    return (
      <Link to="/direccion" className="group on-dark mb-5 flex items-center gap-4 rounded-xl bg-sidebar px-5 py-3.5 text-sidebar-foreground">
        <Compass size={22} className="shrink-0 text-signal" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{plural(n, 'decisión espera', 'decisiones esperan')} tu GO o NO</span>
          <span className="block truncate text-sm text-sidebar-muted">{d.code}: {d.question}</span>
        </span>
        <span className="hidden items-center gap-1.5 text-sm font-medium sm:flex">Abrir Dirección</span>
        <ArrowRight size={17} className="shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    )
  return (
    <section aria-label="Decisiones" className="on-dark mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl bg-sidebar px-5 py-3.5 text-sidebar-foreground">
      <Compass size={22} className="shrink-0 text-signal max-sm:hidden" aria-hidden />
      <div className="min-w-0 flex-1 basis-64" aria-live="polite">
        <p className="font-medium">{d.question}</p>
        <p className="text-sm text-sidebar-muted">Recomendado: {d.recommended}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" className="h-9 min-w-14 bg-signal text-sidebar hover:bg-signal/85" aria-label={`GO a ${d.code}`} onClick={() => actions.answerDecision(d.id, 'go')}>GO</Button>
        <Button size="sm" variant="dark" className="h-9 min-w-14" aria-label={`NO a ${d.code}`} onClick={() => actions.answerDecision(d.id, 'no')}>NO</Button>
        <Link to="/direccion" className="ml-2 flex items-center gap-1.5 text-sm font-medium whitespace-nowrap hover:underline">{n > 1 ? `Ver las ${n}` : 'Abrir Dirección'}<ArrowRight size={15} aria-hidden /></Link>
      </div>
    </section>
  )
}
