import { cn } from '@/lib/utils'

/** Redondel con las iniciales de una persona del cliente. */
export const Inicial = ({ name, className }: { name: string; className?: string }) => (
  <span aria-hidden className={cn('grid size-8 shrink-0 place-items-center rounded-full border border-primary/30 bg-card text-xs font-semibold text-primary', className)}>{name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span>
)
