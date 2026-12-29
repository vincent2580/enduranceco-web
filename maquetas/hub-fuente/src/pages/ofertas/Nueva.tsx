import { CalendarClock, Infinity as SinLimite } from 'lucide-react'
import { useState } from 'react'
import { Responsables } from '@/components/responsables'
import { Button, Dialog, Input, Textarea } from '@/components/ui'
import type { Oferta } from '@/data/ofertas'
import { type Tono, TONOS } from '@/data/servicios'
import { directors } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'
import { Campo, Select } from '../slack/campos'

export const TIPOS = [
  { id: 'servicio' as const, label: 'Servicio', text: 'Lo dais vosotros. Ocupa días de la agenda.', icon: CalendarClock },
  { id: 'infoproducto' as const, label: 'Infoproducto', text: 'Se hace por su cuenta. Sin límite.', icon: SinLimite },
]
export function Colores({ value, onChange }: { value: Tono; onChange: (t: Tono) => void }) {
  return <div role="radiogroup" aria-label="Color" className="flex h-10 flex-wrap items-center gap-1.5">{(Object.keys(TONOS) as Tono[]).map((t) => <button key={t} type="button" role="radio" aria-checked={value === t} aria-label={TONOS[t].label} title={TONOS[t].label} onClick={() => onChange(t)} className={cn('size-6 rounded-full border border-black/10', TONOS[t].chip, value === t && 'ring-2 ring-primary ring-offset-2 ring-offset-card')} />)}</div>
}
/** De cuántos a cuántos días. */
export function Dias({ value, onChange }: { value?: [number, number]; onChange: (d?: [number, number]) => void }) {
  const [a, b] = value ?? [0, 0], n = (s: string) => Math.max(0, Math.min(30, Math.round(Number(s) || 0)))
  const pon = (x: number, y: number) => onChange(x || y ? [Math.max(1, x), Math.max(1, x, y)] : undefined)
  return <span className="flex items-center gap-2 text-sm"><Input type="number" min={0} max={30} aria-label="Días, como poco" value={a || ''} placeholder="—" onChange={(e) => { const x = n(e.target.value); pon(x, x && b < x ? x : b) }} className="tnum" /><span className="text-muted-foreground">a</span><Input type="number" min={0} max={30} aria-label="Días, como mucho" value={b || ''} placeholder="—" onChange={(e) => pon(a, n(e.target.value))} className="tnum" /></span>
}

/** Un servicio o un infoproducto más. Nace con su formulario, su página y sus correos. */
export function OfertaNueva({ onClose }: { onClose: (id?: string) => void }) {
  const { ds } = useHub()
  const t = useTrafico()
  const [o, setO] = useState<Pick<Oferta, 'label' | 'kind' | 'tono' | 'summary' | 'dias' | 'horas' | 'who' | 'includes'>>({ label: '', kind: 'servicio', tono: 'acero', summary: '', dias: [1, 1], horas: 2, who: [directors(ds)[0].id], includes: [] })
  const [price, setPrice] = useState(''), [landing, setLanding] = useState('equipos')
  const set = (p: Partial<typeof o>) => setO({ ...o, ...p }), info = o.kind === 'infoproducto'
  const repetida = t.offers.some((x) => x.label.toLowerCase() === o.label.trim().toLowerCase())
  const save = () => onClose(t.addOffer({ ...o, label: o.label.trim(), summary: o.summary.trim(), dias: info ? undefined : o.dias, horas: info ? o.horas : undefined, price: Number(price) || undefined }, landing || undefined))
  return (
    <Dialog open onOpenChange={(x) => !x && onClose()} title="Oferta nueva" text="Saldrá en leads, proyectos y contenido, con su formulario y sus correos." className="sm:w-[min(36rem,calc(100vw-2rem))]">
      <div role="radiogroup" aria-label="Tipo" className="mb-4 grid gap-2 sm:grid-cols-2">
        {TIPOS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={o.kind === x.id} onClick={() => { set({ kind: x.id, tono: x.id === 'servicio' ? 'acero' : 'beige' }); setLanding(x.id === 'servicio' ? 'equipos' : '') }} className={cn('flex gap-3 rounded-xl border p-3 text-left', o.kind === x.id ? 'border-primary bg-primary-soft/50 ring-1 ring-primary' : 'hover:border-ring')}><x.icon size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden /><span><span className="block text-sm font-medium">{x.label}</span><span className="block text-[13px] text-muted-foreground">{x.text}</span></span></button>)}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Nombre"><Input autoFocus value={o.label} onChange={(e) => set({ label: e.target.value })} placeholder={info ? 'Plantillas de llamada' : 'Acompañamiento'} /></Campo>
        <div><span className="mb-1 block text-[13px] font-medium text-soft">Color</span><Colores value={o.tono} onChange={(tono) => set({ tono })} /></div>
        <Campo label="Qué es, en una frase" className="sm:col-span-2"><Input value={o.summary} onChange={(e) => set({ summary: e.target.value })} /></Campo>
        {info ? <Campo label="Horas de contenido"><Input type="number" min={0} step={0.5} value={o.horas ?? ''} onChange={(e) => set({ horas: Number(e.target.value) || undefined })} className="tnum" /></Campo> : <div><span className="mb-1 block text-[13px] font-medium text-soft">Cuántos días dura</span><Dias value={o.dias} onChange={(dias) => set({ dias })} /></div>}
        <Campo label="Precio (opcional)"><Input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className="tnum" /></Campo>
        <div><span className="mb-1 block text-[13px] font-medium text-soft">{info ? 'Quién lo lleva' : 'Quién lo da'}</span><Responsables ids={o.who} onChange={(who) => set({ who })} de="la oferta" align="start" className="h-10 w-full border border-input bg-card px-2.5 [&>svg]:ml-auto" /></div>
        <Campo label="Página"><Select value={landing} onChange={setLanding} options={[{ value: '', label: 'Una para ella sola' }, ...t.landings.map((l) => ({ value: l.id, label: `La de ${l.name}` }))]} /></Campo>
        <Campo label="Qué incluye (una cosa por línea)" className="sm:col-span-2"><Textarea rows={3} value={o.includes.join('\n')} onChange={(e) => set({ includes: e.target.value.split('\n') })} /></Campo>
      </div>
      <div className="mt-5 flex items-center justify-end gap-2">{repetida && o.label.trim() && <span className="mr-auto text-[13px] text-bad">Ya hay una con ese nombre</span>}<Button variant="ghost" onClick={() => onClose()}>Cancelar</Button><Button disabled={!o.label.trim() || !o.summary.trim() || repetida} onClick={save}>{info ? 'Crear infoproducto' : 'Crear servicio'}</Button></div>
    </Dialog>
  )
}
