import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Foco } from './Foco'
import { TOUR_STEPS } from './steps'

const Ctx = createContext<{ start: () => void; active: boolean }>({ start: () => {}, active: false })
export const useTour = () => useContext(Ctx)

/** La visita vive por encima de las rutas, así sigue abierta en Modo foco. */
export function TourProvider({ children }: { children: ReactNode }) {
  const { ds, skin, modules, actions } = useHub()
  const go = useNavigate()
  const [at, setAt] = useState<number | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const steps = useMemo(() => TOUR_STEPS.filter((s) => !s.module || modules[s.module]), [modules])
  const step = at === null ? null : steps[Math.min(at, steps.length - 1)]

  const show = useCallback(
    (i: number) => {
      setAt(i)
      go(steps[i].route(ds))
    },
    [go, steps, ds],
  )
  const stop = useCallback(() => {
    setAt(null)
    actions.markTourSeen()
  }, [actions])
  const start = useCallback(() => show(0), [show])

  useEffect(() => {
    if (at === null) return
    // Tras cambiar de pantalla, el foco vuelve a la tarjeta de la visita.
    const t = setTimeout(() => card.current?.focus({ preventScroll: true }), 60)
    return () => clearTimeout(t)
  }, [at])
  useEffect(() => {
    if (at === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [at, stop])

  const value = useMemo(() => ({ start, active: at !== null }), [start, at])
  const i = at === null ? 0 : Math.min(at, steps.length - 1)
  return (
    <Ctx.Provider value={value}>
      {children}
      {step && <Foco key={step.id} target={step.target} />}
      {step && (
        <div ref={card} tabIndex={-1} role="dialog" aria-label="Visita guiada" aria-describedby="visita-texto" className="on-dark fixed inset-x-3 bottom-[4.25rem] z-[75] rounded-2xl bg-sidebar p-5 text-sidebar-foreground shadow-2xl ring-1 ring-white/15 outline-none sm:inset-x-auto sm:right-6 sm:w-96 lg:bottom-6">
          <div className="flex items-start justify-between gap-3">
            <p className="tnum text-[13px] text-sidebar-muted">Paso {i + 1} de {steps.length}</p>
            <button type="button" onClick={stop} aria-label="Salir de la visita" className="-mt-1.5 -mr-1.5 rounded-lg p-1.5 text-sidebar-muted hover:bg-white/10 hover:text-sidebar-foreground"><X size={17} /></button>
          </div>
          <div aria-live="polite">
            <h2 className="mt-1 text-lg">{step.title(skin)}</h2>
            <p id="visita-texto" className="mt-1.5 text-sm text-sidebar-muted">{typeof step.text === 'string' ? step.text : step.text(skin)}</p>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <div className="mr-auto flex gap-1 sm:gap-1.5" aria-hidden>
              {steps.map((s, k) => <span key={s.id} className={cn('h-1.5 rounded-full transition-all', k === i ? 'w-3 bg-signal sm:w-4' : k < i ? 'w-1.5 bg-signal/60' : 'w-1.5 bg-white/25')} />)}
            </div>
            {i > 0 && <Button variant="dark" size="sm" aria-label="Anterior" className="max-sm:px-2" onClick={() => show(i - 1)}><ArrowLeft size={14} aria-hidden /><span className="max-sm:hidden">Anterior</span></Button>}
            {i < steps.length - 1
              ? <Button variant="signal" size="sm" onClick={() => show(i + 1)}>Siguiente<ArrowRight size={14} aria-hidden /></Button>
              : <Button variant="signal" size="sm" onClick={stop}>Terminar</Button>}
          </div>
        </div>
      )}
    </Ctx.Provider>
  )
}
