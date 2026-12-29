/** Elegir día, mes, trimestre, año o todo, y moverse adelante y atrás. Lo usan las pantallas de Facturación. */
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { TODAY, toDay } from '@/data/build'
import type { Day } from '@/data/types'
import { capital } from '@/lib/format'
import { cn } from '@/lib/utils'

export type Tramo = 'dia' | 'mes' | 'trimestre' | 'año' | 'todo'
const NOMBRE: Record<Tramo, string> = { dia: 'Día', mes: 'Mes', trimestre: 'Trimestre', año: 'Año', todo: 'Todo' }
const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-ES', o)
const DIA = f({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), MES = f({ month: 'long', year: 'numeric' })

export function usePeriodo(inicio: Tramo = 'mes') {
  const [tramo, setTramo] = useState<Tramo>(inicio)
  const [ref, setRef] = useState(TODAY)
  const y = ref.getFullYear(), m = ref.getMonth(), q = Math.floor(m / 3)
  const [a, b] = tramo === 'dia' ? [ref, ref] : tramo === 'mes' ? [new Date(y, m, 1), new Date(y, m + 1, 0)] : tramo === 'trimestre' ? [new Date(y, q * 3, 1), new Date(y, q * 3 + 3, 0)] : [new Date(y, 0, 1), new Date(y, 11, 31)]
  const desde = tramo === 'todo' ? '0000' : toDay(a), hasta = tramo === 'todo' ? '9999' : toDay(b)
  return {
    tramo, setTramo, ref, setRef, desde, hasta,
    dentro: (d: Day | null | undefined) => !!d && d >= desde && d <= hasta,
    nombre: tramo === 'dia' ? capital(DIA.format(ref)) : tramo === 'mes' ? capital(MES.format(ref).replace(' de ', ' ')) : tramo === 'trimestre' ? `${q + 1}.º trimestre ${y}` : tramo === 'año' ? String(y) : 'Todo',
    mueve: (n: 1 | -1) => setRef(tramo === 'dia' ? new Date(y, m, ref.getDate() + n) : tramo === 'mes' ? new Date(y, m + n, 1) : tramo === 'trimestre' ? new Date(y, m + n * 3, 1) : new Date(y + n, m, 1)),
  }
}
export type Periodo = ReturnType<typeof usePeriodo>

export function BarraPeriodo({ p, tramos = ['dia', 'mes', 'año', 'todo'], className }: { p: Periodo; tramos?: Tramo[]; className?: string }) {
  const flecha = 'grid size-9 place-items-center rounded-lg text-soft hover:bg-boton-hover'
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <div role="group" aria-label="Periodo" className="inline-flex rounded-lg bg-boton p-[3px]">
        {tramos.map((t) => <button key={t} type="button" aria-pressed={p.tramo === t} onClick={() => p.setTramo(t)} className={cn('h-8 rounded-md px-3 text-sm font-medium', p.tramo === t ? 'bg-card text-primary shadow-sm' : 'text-soft')}>{NOMBRE[t]}</button>)}
      </div>
      {p.tramo !== 'todo' && (
        <div className="inline-flex h-[38px] items-center rounded-lg bg-boton">
          <button type="button" aria-label="Anterior" className={flecha} onClick={() => p.mueve(-1)}><ChevronLeft size={16} aria-hidden /></button>
          {p.tramo === 'dia'
            ? <input type="date" aria-label="Día" value={toDay(p.ref)} onChange={(e) => { const [y, m, d] = e.target.value.split('-').map(Number); if (d) p.setRef(new Date(y, m - 1, d)) }} className="tnum h-9 bg-transparent px-1 text-sm font-medium" />
            : <span aria-live="polite" className="tnum min-w-36 text-center text-sm font-medium">{p.nombre}</span>}
          <button type="button" aria-label="Siguiente" className={flecha} onClick={() => p.mueve(1)}><ChevronRight size={16} aria-hidden /></button>
        </div>
      )}
    </div>
  )
}
