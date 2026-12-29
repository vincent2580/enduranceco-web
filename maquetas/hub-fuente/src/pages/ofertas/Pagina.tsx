/** Cómo se ve una oferta desde fuera: su página y su correo. */
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { duracion, type Landing, type Oferta } from '@/data/ofertas'
import { chipDe } from '@/data/servicios'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import type { Trafico } from '@/state/trafico'

export const comparten = (t: Trafico, l: Landing) => t.offers.filter((o) => o.landing === l.id && o.on)
/** Cabecera de la página. Si la comparten varias ofertas, deja elegir. */
export function Portada({ t, landing, oferta, onPick }: { t: Trafico; landing: Landing; oferta: Oferta; onPick: (id: string) => void }) {
  const { skin } = useHub()
  const varias = comparten(t, landing)
  return (
    <>
      <div className="on-dark grid items-center gap-5 bg-sidebar p-6 text-sidebar-foreground sm:grid-cols-[minmax(0,1fr)_11rem]">
        <div><p className="text-sm text-sidebar-muted">{skin.company}</p><p className="font-heading mt-2 text-2xl leading-tight font-semibold tracking-tight break-words">{landing.title}</p><p className="mt-2 text-sm text-sidebar-muted">{landing.text}</p></div>
        <img src={`/shared/img/${landing.img}.webp`} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
      </div>
      {varias.length > 1 && (
        <div role="group" aria-label="Qué necesitas" className="grid gap-2 border-b p-4 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
          {varias.map((o) => <button key={o.id} type="button" aria-pressed={o.id === oferta.id} onClick={() => onPick(o.id)} className={cn('rounded-lg border px-3 py-2.5 text-left', o.id === oferta.id ? 'border-primary ring-1 ring-primary' : 'hover:border-ring')}><span className="block text-sm font-medium">{o.label}</span><span className="block text-[13px] text-muted-foreground">{duracion(o)}</span></button>)}
        </div>
      )}
    </>
  )
}
export const Incluye = ({ o }: { o: Oferta }) => { const l = o.includes.filter((x) => x.trim()); return l.length ? <ul className="grid gap-2 text-sm">{l.map((x) => <li key={x} className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden />{x}</li>)}</ul> : null }

export function VistaLanding({ t, oferta: o, landing, onPick, boton }: { t: Trafico; oferta: Oferta; landing: Landing; onPick: (id: string) => void; boton: ReactNode }) {
  return (
    <div data-landing className="overflow-hidden rounded-xl border bg-card">
      <Portada t={t} landing={landing} oferta={o} onPick={onPick} />
      <div className="grid gap-4 p-6"><div><span className={cn('rounded-md px-1.5 py-0.5 text-xs font-medium', chipDe(o.id))}>{o.label}</span><p className="mt-2 text-lg leading-snug font-semibold">{o.summary}</p><p className="mt-1 text-sm text-muted-foreground">{duracion(o)}</p></div><Incluye o={o} /><div>{boton}</div></div>
    </div>
  )
}
export function VistaCorreo({ oferta: o, landing }: { oferta: Oferta; landing: Landing }) {
  const { skin, me } = useHub()
  return (
    <div data-correo-vista className="rounded-xl border bg-muted/60 p-4 sm:p-6">
      <div className="mx-auto max-w-md overflow-hidden rounded-lg border bg-card">
        <p className="border-b px-5 py-3 text-[13px] text-muted-foreground">De {skin.company}<span className="block text-sm font-semibold text-foreground">{o.email.subject || 'Sin asunto'}</span></p>
        <img src={`/shared/img/${landing.img}.webp`} alt="" className="aspect-[2/1] w-full object-cover" />
        <div className="grid gap-4 p-5 text-sm leading-relaxed"><p>Hola, Paula:</p><p className="whitespace-pre-wrap">{o.email.text}</p><Incluye o={o} /><span className="inline-flex h-11 w-fit items-center rounded-lg bg-primary px-5 font-medium text-primary-foreground">{o.email.button}</span><p>Un saludo,<br />{me.name}</p></div>
        <p className="border-t px-5 py-3 text-xs text-muted-foreground">Recibes este correo porque nos diste permiso. Darme de baja.</p>
      </div>
    </div>
  )
}
