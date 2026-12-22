/** Campos de formulario que comparten Slack, Clientes y las propuestas del asistente. */
import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Etiqueta encima de un control. */
export function Campo({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block min-w-0', className)}>
      <span className="mb-1 block text-[13px] font-medium text-soft">{label}</span>
      {children}
    </label>
  )
}

/** Lista desplegable del propio navegador: en el móvil se abre la del teléfono. */
export function Select<T extends string>({ value, onChange, options, className, ...p }: Omit<ComponentProps<'select'>, 'value' | 'onChange'> & { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <span className="relative block min-w-0">
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={cn('h-10 w-full appearance-none truncate rounded-lg border border-input bg-card pr-8 pl-3 text-sm text-foreground hover:bg-muted', className)} {...p}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </span>
  )
}
