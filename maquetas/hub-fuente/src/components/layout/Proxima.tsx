import { ArrowRight, Check, Clock, ListTodo, Lock, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Input } from '@/components/ui'
import { TODAY, toDay } from '@/data/build'
import { fmtDate, fmtMinutes } from '@/lib/format'
import { cn } from '@/lib/utils'
import { addDay } from '@/state/acciones'
import { useProxima } from '@/state/proxima'
import { useAbrir } from '../acciones/Acciones'

const BASE = 'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap'
const LLENO = 'bg-signal text-sidebar hover:brightness-95'

/** Como en el CRM Broker: «Realizar tarea», después «Hecho» y «Posponer», y al terminar «Próxima tarea». `dark`: el móvil, solo con iconos. */
export function Proxima({ dark }: { dark?: boolean }) {
  const t = useProxima()
  // La tarea que toca se queda fija aunque se termine en otra pantalla: así se ve que ya se puede pasar a la siguiente.
  const id = t.actual?.id
  useEffect(() => { if (id && t.turno.ancla !== id) t.pon({ ancla: id }) }, [id, t.turno.ancla])
  const cuenta = t.n > 0 && !t.acabada && <span className="tnum rounded-md bg-sidebar/15 px-1.5 text-xs leading-5" aria-label={`tarea ${t.k} de ${t.n}`}>{t.k}/{t.n}</span>
  const forma = cn(BASE, LLENO, dark && 'w-10 px-0')

  if (t.estado === 'dentro') return (
    <div role="group" aria-label={`Tarea ${t.k} de ${t.n}: ${t.actual!.title}`} className="flex shrink-0 gap-1.5">
      <button key="hecho" type="button" onClick={t.hecho} title={`Marcar como hecha: ${t.actual!.title}`} aria-label={dark ? 'Hecho' : undefined} className={cn(forma, 'px-entra')}><Check size={16} strokeWidth={2.6} aria-hidden />{!dark && <>Hecho{cuenta}</>}</button>
      <Posponer dark={dark} onPick={t.posponer} />
    </div>
  )
  if (t.estado !== 'libre') {
    const texto = t.siguiente ? `Próxima tarea: ${t.siguiente.title}` : 'Todo hecho · Volver al inicio'
    return (
      <button key={t.estado} type="button" onClick={t.seguir} title={texto} aria-label={texto} className={cn(forma, 'px-sigue', !dark && 'max-w-[min(27rem,34vw)]')}>
        {!dark && <span className="relative z-[1] min-w-0 truncate">{texto}</span>}
        <span aria-hidden className="relative z-[1] grid size-[18px] shrink-0 place-items-center *:[grid-area:1/1]"><Lock size={15} className="px-candado" /><ArrowRight size={16} className="px-flecha" /></span>
      </button>
    )
  }
  const texto = t.acabada ? 'Todo hecho' : 'Realizar tarea'
  return (
    <button key="libre" type="button" onClick={t.realizar} title={t.actual ? `Ahora: ${t.actual.title}` : undefined} aria-label={dark ? `${texto}${t.actual ? `, ${t.k} de ${t.n}` : ''}` : undefined} className={cn(forma, t.turno.dentro && 'px-entra')}>
      <Zap size={16} strokeWidth={2.4} aria-hidden />{!dark && <>{texto}{cuenta}</>}
    </button>
  )
}

const OPCIONES: [string, number][] = [['Mañana', 1], ['En 3 días', 3], ['La semana que viene', 7]]

function Posponer({ dark, onPick }: { dark?: boolean; onPick: (day: string, time?: string) => void }) {
  const hoy = toDay(TODAY)
  const [open, setOpen] = useState(false)
  const [day, setDay] = useState(addDay(hoy, 1))
  const [time, setTime] = useState('')
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus() } }
    addEventListener('pointerdown', out)
    addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc) }
  }, [open])
  const pick = (d: string, h?: string) => { setOpen(false); onPick(d, h) }
  return (
    <div ref={box} className="relative">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={dark ? 'Posponer' : undefined} onClick={() => setOpen(!open)} className={cn(BASE, 'px-entra bg-signal/15 text-signal inset-ring inset-ring-signal/60 transition-colors hover:bg-signal/25 aria-expanded:bg-signal/25', dark && 'w-10 px-0')}>
        <Clock size={15} aria-hidden />{!dark && 'Posponer'}
      </button>
      {open && (
        <div role="dialog" aria-label="Posponer" className="animate-rise absolute top-full right-0 z-[70] mt-2 w-[min(19rem,calc(100vw-1.5rem))] rounded-xl border bg-popover p-3 text-foreground shadow-lg max-lg:fixed max-lg:top-14 max-lg:right-3">
          <p className="px-2 text-[13px] text-muted-foreground">Posponer hasta</p>
          <div className="mt-1 grid">
            {OPCIONES.map(([label, k]) => <button key={k} type="button" onClick={() => pick(addDay(hoy, k))} className="flex h-10 items-center justify-between gap-3 rounded-lg px-2 text-left text-sm font-medium hover:bg-primary-soft">{label}<span className="tnum text-[13px] font-normal text-muted-foreground">{fmtDate(addDay(hoy, k))}</span></button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); pick(day, time || undefined) }} className="mt-2 border-t px-2 pt-3">
            <div className="grid grid-cols-[1.25fr_1fr] gap-2 text-[13px] text-muted-foreground">
              <label className="min-w-0">Fecha<Input type="date" required min={hoy} value={day} onChange={(e) => setDay(e.target.value)} className="mt-1 px-2 text-foreground" /></label>
              <label className="min-w-0">Hora (opcional)<Input type="time" step={900} value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 px-2 text-foreground" /></label>
            </div>
            <Button type="submit" size="sm" className="mt-3 w-full">Posponer</Button>
            <p className="mt-2 text-[13px] text-muted-foreground">Pasa al final de tu lista.</p>
          </form>
        </div>
      )}
    </div>
  )
}

/** Encima de la ficha, qué hay que hacer en ella. Lo que ya sale como aviso en la ficha del cliente no se repite. */
export function EnCurso() {
  const { estado, actual } = useProxima()
  const { abrir } = useAbrir()
  if (estado !== 'dentro' || !actual || (actual.from === 'propia' && actual.orgId)) return null
  return (
    <section aria-label="Tarea en curso" className="px-entra mb-4 flex items-center gap-2.5 rounded-xl bg-primary-soft py-2 pr-2 pl-4 text-sm text-primary">
      <ListTodo size={16} className="shrink-0" aria-hidden />
      <p className="min-w-0 flex-1"><strong className="font-semibold">{actual.title}</strong> <span className="tnum whitespace-nowrap">· {fmtMinutes(actual.min)}</span></p>
      <Button size="sm" variant="outline" onClick={() => abrir(actual.id)}>Ver tarea</Button>
    </section>
  )
}
