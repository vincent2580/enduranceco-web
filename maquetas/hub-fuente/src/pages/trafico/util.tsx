import { type NetId, netOf, type PieceStatus, type Totals } from '@/data/trafico'
import type { Person } from '@/data/types'
import type { Tone } from '@/lib/constants'
import { directors, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

export type View = 'panel' | 'ideas' | 'contenido' | 'calendario' | 'ebook' | 'flujo' | 'contactos'
export const STATUS: Record<PieceStatus, { label: string; tone: Tone }> = {
  guion: { label: 'Guion', tone: 'neutral' },
  montaje: { label: 'Montaje', tone: 'info' },
  revision: { label: 'Por aprobar', tone: 'warn' },
  programada: { label: 'Programada', tone: 'primary' },
  publicada: { label: 'Publicada', tone: 'ok' },
}
const int = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 })
const dec = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
export const fmtNum = (v: number) => int.format(v)
export const fmtPct = (a: number, b: number) => (b ? `${dec.format((a / b) * 100)} %` : 'sin datos')
export const KEYS: { key: keyof Totals; label: string }[] = [
  { key: 'reach', label: 'Alcance' },
  { key: 'visits', label: 'Visitas a la web' },
  { key: 'leads', label: 'Descargas del ebook' },
  { key: 'consent', label: 'Con permiso' },
]

/** Las dos personas que llevan el contenido: quienes dirigen y, si solo hay una, alguien del equipo. */
export function useOwners(): [Person, Person] {
  const { ds } = useHub()
  const all = [...directors(ds), ...team(ds).filter((p) => !ds.directorIds.includes(p.id))]
  return [all[0], all[1]]
}

/** Marca corta de una red. Sin logotipos: iniciales. */
export function Net({ id, className }: { id: NetId; className?: string }) {
  const x = netOf(id)
  return <span title={x.name} className={cn('inline-grid h-5 min-w-6 shrink-0 place-items-center rounded-sm bg-sidebar px-1 text-[11px] leading-none font-semibold text-sidebar-foreground', className)}><span aria-hidden>{x.short}</span><span className="sr-only">{x.name}</span></span>
}
export const NetList = ({ ids, className }: { ids: NetId[]; className?: string }) => <span className={cn('inline-flex flex-wrap gap-1', className)}>{ids.map((id) => <Net key={id} id={id} />)}</span>
