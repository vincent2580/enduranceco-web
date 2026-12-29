import { ServicioChip } from '@/components/servicio'
import { Picker } from '@/components/ui'
import type { Trafico } from '@/state/trafico'

/** A qué oferta lleva una idea o una pieza: cambia lo que se pide al final. */
export const LlevaA = ({ t, value = 'ebook', onChange, de }: { t: Trafico; value?: string; onChange: (id: string) => void; de: string }) => (
  <Picker className="h-10" label={`A qué oferta lleva «${de}»`} value={value} onChange={onChange} options={t.offers.filter((o) => o.on || o.id === value).map((o) => ({ value: o.id, label: o.label }))} trigger={<span className="flex items-center gap-2"><span className="font-normal text-muted-foreground">Lleva a</span><ServicioChip id={value} /></span>} />
)
