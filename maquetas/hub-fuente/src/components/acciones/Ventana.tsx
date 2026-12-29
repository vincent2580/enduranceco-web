import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type Sitio = { left: number; right: number; top: number; bottom: number } | null

/** Ventana al lado de donde se ha pulsado. En el móvil sale abajo, a todo el ancho. */
export function Ventana({ label, at, dirty, onClose, className, children }: { label: string; at: Sitio; dirty?: () => boolean; onClose: () => void; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const place = () => {
    const d = ref.current
    if (!d) return
    if (innerWidth < 768) { d.style.cssText = 'left:0;right:0;top:auto;bottom:0'; return }
    const w = d.offsetWidth, h = d.offsetHeight
    let x = at ? at.right + 10 : (innerWidth - w) / 2
    if (at && x + w > innerWidth - 12) x = at.left - w - 10
    if (x < 12) x = Math.max(12, Math.min(innerWidth - w - 12, (at?.left ?? 0) + 40))
    d.style.cssText = `left:${x}px;top:${Math.max(12, Math.min(innerHeight - h - 12, at ? at.top - 40 : (innerHeight - h) / 2))}px`
  }
  useLayoutEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    place()
    const o = new ResizeObserver(place)
    o.observe(d)
    addEventListener('resize', place)
    return () => { o.disconnect(); removeEventListener('resize', place) }
  })
  // Al cerrar, el foco vuelve a donde estaba.
  useEffect(() => { const d = ref.current!; return () => d.close() }, [])
  return (
    <dialog
      ref={ref} aria-label={label}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onPointerDown={(e) => {
        const r = ref.current!.getBoundingClientRect()
        if (e.target === ref.current && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) && !dirty?.()) { e.preventDefault(); onClose() }
      }}
      className={cn('fixed m-0 max-h-[calc(100dvh-1.5rem)] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl border bg-card text-foreground shadow-2xl backdrop:bg-black/40 md:w-[27rem] md:rounded-2xl', at && 'md:backdrop:bg-transparent', className)}
    >
      {children}
    </dialog>
  )
}
/** Una línea con su icono, como en una agenda. */
export function Linea({ icon, children, className }: { icon: ReactNode; children: ReactNode; className?: string }) {
  return <div className={cn('grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3', className)}><span className="mt-2.5 text-muted-foreground" aria-hidden>{icon}</span><div className="min-w-0">{children}</div></div>
}
export const chip = (on: boolean) => cn('inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] transition-colors', on ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')
