/** Fechas libres de un servicio y cómo se reservan en el calendario del equipo. */
import type { Oferta } from '@/data/ofertas'
import { type Hueco, huecos, textoHueco } from '@/lib/huecos'
import { newId, useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { Campo, Select } from '@/pages/slack/campos'

/** Los próximos huecos, para elegir uno. No sale nada si la oferta no ocupa agenda. */
export function Fechas({ oferta, value, onChange, className }: { oferta?: Oferta; value: Hueco | null; onChange: (h: Hueco | null) => void; className?: string }) {
  const { ds } = useHub()
  const list = huecos(ds, oferta, 6)
  if (!oferta?.dias) return null
  return <Campo label={`Fechas libres (${oferta.dias[0]} ${oferta.dias[0] === 1 ? 'día' : 'días'})`} className={className}><Select value={value?.from ?? ''} onChange={(d) => onChange(list.find((h) => h.from === d) ?? null)} options={[{ value: '', label: list.length ? 'Aún sin fecha' : 'No hay huecos en cuatro meses' }, ...list.map((h) => ({ value: h.from, label: textoHueco(h) }))]} /></Campo>
}
/** Aparta esos días en el calendario. Mientras el lead no sea cliente, por confirmar. */
export function useReservar() {
  const { me } = useHub()
  const a = useAcciones()
  return (o: Oferta, h: Hueco, name: string, orgId?: string) => a.save({ id: newId(), kind: 'evento', title: `${o.label}: ${name} (por confirmar)`, day: h.from, last: h.to, min: 60, who: [h.personId], orgId, done: false, from: 'propia' }, { meId: me.id })
}
