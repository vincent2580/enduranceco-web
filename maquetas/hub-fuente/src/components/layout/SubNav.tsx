import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { navEntries } from './nav'

/** Los subapartados del menú, en el móvil y la tableta, donde no hay menú a la izquierda. */
export function SubNav({ de, inicio }: { de: string; inicio: string }) {
  const { skin } = useHub()
  const e = navEntries(skin).find((x) => x.to === de)!
  const nav = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  // En el móvil no caben todos: el elegido se queda siempre a la vista.
  useEffect(() => {
    const n = nav.current, a = n?.querySelector<HTMLElement>('[aria-current=page]')
    if (n && a) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2
  }, [pathname])
  return (
    <nav ref={nav} aria-label={e.label} className="relative -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
      {[{ to: de, label: inicio }, ...e.children!].map((x) => (
        <NavLink key={x.to} to={x.to} end className={({ isActive }) => cn('inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium', isActive ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{x.label}</NavLink>
      ))}
    </nav>
  )
}
