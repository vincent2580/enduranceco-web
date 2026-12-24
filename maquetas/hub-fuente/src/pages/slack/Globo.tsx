import { type ReactNode, useEffect, useRef, useState } from 'react'
import { EMOJIS } from '@/data/slack-extra'
import { cn } from '@/lib/utils'

/** Botón que abre un cuadro pequeño. Va en posición fija para que no lo corte la lista de mensajes. */
export function Globo({ label, icon, className, width = 288, height = 300, children }: { label: string; icon: ReactNode; className?: string; width?: number; height?: number; children: (close: () => void) => ReactNode }) {
  const [at, setAt] = useState<{ left: number; top: number } | null>(null)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!at) return
    const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) setAt(null) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setAt(null); box.current?.querySelector('button')?.focus() } }
    document.addEventListener('pointerdown', out)
    document.addEventListener('scroll', out, true)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('scroll', out, true); document.removeEventListener('keydown', esc) }
  }, [at])
  const open = () => {
    const r = box.current!.getBoundingClientRect()
    setAt(at ? null : { left: Math.max(8, Math.min(r.left, innerWidth - width - 8)), top: r.top > height + 12 ? r.top - height - 6 : Math.max(8, Math.min(r.bottom + 6, innerHeight - height - 8)) })
  }
  return (
    <span ref={box} className="inline-flex">
      <button type="button" title={label} aria-label={label} aria-expanded={!!at} onClick={open} className={cn('grid size-8 place-items-center rounded-md text-soft hover:bg-muted hover:text-primary', className)}>{icon}</button>
      {at && <div role="dialog" aria-label={label} style={{ ...at, width, height }} className="fixed z-[75] overflow-y-auto rounded-xl border bg-popover p-3 text-left text-sm text-foreground shadow-lg">{children(() => setAt(null))}</div>}
    </span>
  )
}
export const Emojis = ({ onPick }: { onPick: (e: string) => void }) => (
  <div className="grid gap-2">
    {EMOJIS.map(([name, list]) => (
      <div key={name}>
        <p className="text-xs text-muted-foreground">{name}</p>
        <div className="grid grid-cols-8">{list.map((e) => <button key={e} type="button" aria-label={e} onClick={() => onPick(e)} className="grid size-8 place-items-center rounded-md text-lg hover:bg-muted">{e}</button>)}</div>
      </div>
    ))}
  </div>
)
/** Horas habituales y una a elegir. Sirve para programar mensajes y para recordatorios. */
export function Horas({ onPick }: { onPick: (iso: string) => void }) {
  const [own, setOwn] = useState('')
  const at = (days: number, h: number) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d.toISOString() }
  const monday = ((8 - new Date().getDay()) % 7) || 7
  const rows: [string, () => string][] = [['En 20 minutos', () => new Date(Date.now() + 1_200_000).toISOString()], ['En 1 hora', () => new Date(Date.now() + 3_600_000).toISOString()], ['Mañana a las 9:00', () => at(1, 9)], ['El lunes a las 9:00', () => at(monday, 9)]]
  return (
    <div className="grid gap-0.5">
      {rows.map(([l, f]) => <button key={l} type="button" onClick={() => onPick(f())} className="rounded-lg px-2.5 py-1.5 text-left hover:bg-muted">{l}</button>)}
      <label className="mt-1 border-t px-2.5 pt-2 text-[13px] text-muted-foreground">Otro momento<input type="datetime-local" value={own} onChange={(e) => setOwn(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-input bg-card px-2 text-sm text-foreground" /></label>
      <button type="button" disabled={!own || new Date(own).getTime() <= Date.now()} onClick={() => onPick(new Date(own).toISOString())} className="mt-1.5 h-9 rounded-lg bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">Elegir</button>
    </div>
  )
}
