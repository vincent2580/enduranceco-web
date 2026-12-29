import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { navEntries } from './nav'

/** Los subapartados del menú, en el móvil y la tableta, donde no hay menú a la izquierda. */
export function SubNav({ de, inicio }: { de: string; inicio: string }) {
  const { skin } = useHub()
  const e = navEntries(skin).find((x) => x.to === de)!
  return (
    <nav aria-label={e.label} className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
      {[{ to: de, label: inicio }, ...e.children!].map((x) => (
        <NavLink key={x.to} to={x.to} end className={({ isActive }) => cn('inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium', isActive ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{x.label}</NavLink>
      ))}
    </nav>
  )
}
