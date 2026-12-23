import { ArrowRight, BookOpen, Mail, ShieldCheck } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Button, Card, CardHeader, Input, Picker } from '@/components/ui'
import { EBOOK, type Interest, INTERESTS, type NetId, NETS } from '@/data/trafico'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import type { Trafico } from '@/state/trafico'
import type { View } from './util'

const KEYS = Object.keys(INTERESTS) as Interest[]
const EMPTY = { name: 'Paula Ejemplo', email: 'paula@ejemplo.es', phone: '600 000 000' }

/** La página de descarga, tal como la vería quien llega desde una red, y lo que pasa después. */
export function Ebook({ t, go }: { t: Trafico; go: (v: View) => void }) {
  const { skin } = useHub()
  const [form, setForm] = useState(EMPTY)
  const [interest, setInterest] = useState<Interest>('vender')
  const [consent, setConsent] = useState(false)
  const [net, setNet] = useState<NetId>('linkedin')
  const [sent, setSent] = useState<{ name: string; consent: boolean } | null>(null)
  const field = (key: keyof typeof form, label: string, type: string) => (
    <label className="block text-sm font-medium">{label}<Input required type={type} autoComplete="off" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-1 h-11 font-normal" /></label>
  )
  const submit = (e: FormEvent) => {
    e.preventDefault()
    t.addLead({ ...form, interest, consent, net })
    setSent({ name: form.name.split(' ')[0], consent })
  }
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
      <section aria-label="Página de descarga" className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base">Página de descarga</h2>
          <Picker label="Llega desde" value={net} onChange={setNet} align="end" options={NETS.map((n) => ({ value: n.id, label: n.name }))} trigger={<span><span className="font-normal text-muted-foreground">Llega desde </span>{NETS.find((n) => n.id === net)!.name}</span>} />
        </div>
        <div className="overflow-hidden rounded-xl border bg-card shadow-card">
          <div className="on-dark grid items-center gap-5 bg-sidebar p-6 text-sidebar-foreground sm:grid-cols-[minmax(0,1fr)_11rem]">
            <div>
              <p className="text-sm text-sidebar-muted">{skin.company}</p>
              <p className="font-heading mt-2 text-2xl leading-tight font-semibold tracking-tight">{EBOOK}</p>
              <p className="mt-2 text-sm text-sidebar-muted">Un ebook corto, gratis y con ejemplos de calle. Título provisional.</p>
            </div>
            <img src="/shared/img/realista-ebook-curso-640.webp" alt="Tableta con la portada del ebook junto a un cuaderno" className="aspect-[4/3] w-full rounded-lg object-cover" />
          </div>
          {sent ? (
            <div role="status" className="p-6">
              <p className="font-heading text-lg font-semibold">{sent.name}, el ebook va de camino</p>
              <p className="mt-1 text-soft">{sent.consent ? `Ha dado permiso: recibirá los dos correos de «${INTERESTS[interest].label}».` : 'No ha marcado la casilla: recibe el ebook y nada más.'}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => go('contactos')}>Ver el contacto<ArrowRight size={15} aria-hidden /></Button>
                <Button variant="outline" onClick={() => { setSent(null); setConsent(false) }}>Probar otra vez</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">{field('name', 'Nombre', 'text')}</div>
              {field('email', 'Correo', 'email')}
              {field('phone', 'Teléfono', 'tel')}
              <fieldset className="sm:col-span-2">
                <legend className="mb-1.5 text-sm font-medium">¿Qué te gustaría mejorar?</legend>
                <div className="flex flex-wrap gap-2">
                  {KEYS.map((k) => (
                    <label key={k} className={cn('cursor-pointer rounded-lg border px-3 py-2 text-sm has-focus-visible:outline-2 has-focus-visible:outline-ring', interest === k ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-input')}>
                      <input type="radio" name="interes" className="sr-only" checked={interest === k} onChange={() => setInterest(k)} />{INTERESTS[k].label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="flex cursor-pointer items-start gap-3 text-sm sm:col-span-2">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-primary" />
                <span>Quiero recibir también consejos y ofertas de {skin.company} por correo. Puedo darme de baja cuando quiera. <span className="text-muted-foreground">(Opcional)</span></span>
              </label>
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" className="w-full sm:w-auto">Enviadme el ebook</Button>
                <p className="mt-2.5 text-[13px] text-muted-foreground">Es una demo: no escribas datos reales. No se envía ni se guarda nada.</p>
              </div>
            </form>
          )}
        </div>
      </section>

      <div className="grid min-w-0 gap-5">
        <Card>
          <CardHeader title="Lo que pasa después" text={`Si elige «${INTERESTS[interest].label}», se le ofrece: ${INTERESTS[interest].offer}`} />
          <ol className="border-t px-5 py-4">
            {[{ when: 'Al momento', title: 'El ebook', text: 'Lo recibe todo el mundo.', free: true, off: false }, ...INTERESTS[interest].steps.map((s, k) => ({ ...s, free: false, off: !t.auto.correos || t.paused.includes(k ? 'oferta' : 'correo1') }))].map((s, i, all) => {
              const on = (s.free || consent) && !s.off
              return (
                <li key={s.title} className={cn('relative flex gap-3.5 pb-5 last:pb-0', !on && 'opacity-60')}>
                  {i < all.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />}
                  <span className={cn('grid size-8 shrink-0 place-items-center rounded-full', on ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{s.free ? <BookOpen size={15} aria-hidden /> : <Mail size={15} aria-hidden />}</span>
                  <span className="min-w-0 text-sm">
                    <span className="block text-[13px] text-muted-foreground">{s.when}</span>
                    <span className="block font-medium">{s.title}</span>
                    <span className="block text-soft">{on ? s.text : s.off ? 'En pausa en el flujo: no sale.' : 'No sale: falta el permiso.'}</span>
                  </span>
                </li>
              )
            })}
          </ol>
          <div className="border-t px-5 py-3"><Button variant="ghost" size="sm" className="-ml-3" onClick={() => go('flujo')}>Ver el flujo completo<ArrowRight size={14} aria-hidden /></Button></div>
        </Card>
        <p className="flex items-start gap-2.5 rounded-xl bg-info-soft px-4 py-3 text-sm text-info"><ShieldCheck size={18} className="mt-0.5 shrink-0" aria-hidden />Marca y desmarca la casilla para ver qué correos salen. Sin permiso, solo se envía el ebook.</p>
      </div>
    </div>
  )
}
