import { Plus } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** Botón para añadir algo: guiones largos y letra fina, que se vuelven más gruesos al pasar el cursor. El ancho no cambia. */
export const Nuevo = ({ children, icon: Icon = Plus, className, ...p }: Omit<ComponentProps<'button'>, 'children'> & { children: string; icon?: typeof Plus }) => (
  <button type="button" className={cn('punteado nuevo flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm text-primary', className)} {...p}>
    <Icon size={16} aria-hidden /><span data-t={children}>{children}</span>
  </button>
)
