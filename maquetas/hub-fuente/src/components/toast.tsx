/** Avisos cortos abajo. Uso: toast('Tarea creada', { detail: 'PEC-18', undo: () => … }) */
import { Check, X } from 'lucide-react'
import { useEffect, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'

export interface ToastItem {
  id: number
  text: string
  detail?: string
  undo?: () => void
}
let items: ToastItem[] = []
let seq = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const close = (id: number) => {
  items = items.filter((t) => t.id !== id)
  emit()
}

export function toast(text: string, opts: { detail?: string; undo?: () => void } = {}) {
  const id = ++seq
  items = [...items.slice(-1), { id, text, ...opts }]
  emit()
  setTimeout(() => close(id), opts.undo ? 6000 : 4000)
}

/** Canales a la vista. Mientras haya uno, los avisos salen dentro de él y no flotando. */
let slots = 0
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l))

/** Avisos flotantes, abajo. No salen si hay un <ToastSlot> en pantalla. */
export function Toaster() {
  const floating = useSyncExternalStore(subscribe, () => slots === 0)
  return floating ? <Avisos className="pointer-events-none fixed inset-x-3 bottom-20 z-[80] items-center lg:inset-x-auto lg:right-6 lg:bottom-6 lg:items-end" /> : null
}
/** Sitio propio para los avisos, en el flujo de la página: empuja el contenido y no tapa nada. */
export function ToastSlot({ className }: { className?: string }) {
  useEffect(() => {
    slots++
    emit()
    return () => {
      slots--
      emit()
    }
  }, [])
  return <Avisos wide className={className} />
}

function Avisos({ className, wide }: { className?: string; wide?: boolean }) {
  const list = useSyncExternalStore(subscribe, () => items)
  return (
    <div aria-live="polite" className={cn('on-dark flex flex-col gap-2 empty:hidden', className)}>
      {(wide ? list.slice(-1) : list).map((t) => (
        <div key={t.id} role="status" className={cn('animate-rise pointer-events-auto flex w-full items-start gap-3 rounded-xl bg-sidebar px-4 text-sm text-sidebar-foreground', wide ? 'py-2' : 'max-w-sm py-3 shadow-lg')}>
          <Check size={16} className="mt-0.5 shrink-0 text-signal" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-medium">{t.text}</p>
            {t.detail && <p className="mt-0.5 text-sidebar-muted">{t.detail}</p>}
          </div>
          {t.undo && (
            <button type="button" className="shrink-0 rounded-md px-1.5 font-medium text-signal hover:underline" onClick={() => { t.undo!(); close(t.id) }}>
              Deshacer
            </button>
          )}
          <button type="button" aria-label="Cerrar aviso" className="shrink-0 rounded-md p-0.5 text-sidebar-muted hover:text-sidebar-foreground" onClick={() => close(t.id)}>
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  )
}
