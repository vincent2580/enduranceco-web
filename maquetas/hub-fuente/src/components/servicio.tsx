import { chipDe, SERVICIOS, servicio } from '@/data/servicios'
import type { Servicio } from '@/data/types'
import { cn } from '@/lib/utils'

export const ServicioChip = ({ id, className }: { id: Servicio; className?: string }) => <span className={cn('inline-flex shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium', chipDe(id), className)}>{servicio(id)}</span>

export type FiltroServicio = Servicio | 'todos'
/** Los servicios, con cuántos hay de cada uno. */
export function Servicios({ value, onChange, count }: { value: FiltroServicio; onChange: (s: FiltroServicio) => void; count: (s: FiltroServicio) => number }) {
  return (
    <div role="group" aria-label="Servicio" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
      {[{ id: 'todos' as const, label: 'Todos' }, ...SERVICIOS].map((s) => (
        <button key={s.id} type="button" aria-pressed={value === s.id} onClick={() => onChange(s.id)} className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm', value === s.id ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>
          {s.id !== 'todos' && <span aria-hidden className={cn('mr-2 inline-block size-2.5 rounded-full border align-[-1px]', value === s.id ? 'border-white/80' : 'border-black/15', chipDe(s.id))} />}{s.label} <span className="tnum font-normal opacity-80">{count(s.id)}</span>
        </button>
      ))}
    </div>
  )
}
