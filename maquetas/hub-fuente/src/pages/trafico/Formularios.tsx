import { ArrowRight, Mail, Phone, Plus, X } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { useReservar } from '@/components/fechas'
import { ServicioChip } from '@/components/servicio'
import { Badge, Button, Card, CardHeader, Dialog, Input, Picker, Switch, Textarea } from '@/components/ui'
import { organico, pagado } from '@/data/captacion'
import { masDias } from '@/data/facturacion'
import { claveCorreo, flujoDe } from '@/data/flujo'
import type { Formulario, Pregunta } from '@/data/formularios'
import { chipDe, SERVICIOS } from '@/data/servicios'
import { type Interest, INTERESTS, type NetId, NETS } from '@/data/trafico'
import type { Servicio } from '@/data/types'
import { fmtDate, plural } from '@/lib/format'
import { type Hueco, huecos, quien, textoHueco } from '@/lib/huecos'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import type { Trafico } from '@/state/trafico'
import { Campo, Select } from '../slack/campos'
import { Portada } from '../ofertas/Pagina'
import { Contactos } from './Contactos'
import { fmtPct, type View } from './util'

/** Quienes han rellenado un formulario en los últimos 30 días, con los de la demo. */
export const respuestas = (t: Trafico, id: string) => {
  const tuyos = t.added.filter((l) => (l.form ?? 'ebook') === id).length, o = organico({ dias: 30 }, id).leads + tuyos, p = pagado({ dias: 30 }, id).leads
  return { o, p, total: o + p }
}
const interesDe = (answer?: string): Interest => (Object.keys(INTERESTS) as Interest[]).find((k) => INTERESTS[k].label === answer) ?? 'vender'

/** Elegir formulario: cada uno con lo que ha traído este mes. */
export function Eleccion({ t, form, onPick, onNew }: { t: Trafico; form: Formulario; onPick: (id: string) => void; onNew?: () => void }) {
  return (
    <div role="group" aria-label="Formulario" className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))]">
      {t.forms.map((f) => {
        const n = respuestas(t, f.id).total
        return (
          <button key={f.id} type="button" aria-pressed={f.id === form.id} onClick={() => onPick(f.id)} className={cn('rounded-xl border bg-card px-4 py-3 text-left transition-colors', f.id === form.id ? 'border-primary ring-1 ring-primary' : 'hover:border-ring')}>
            <span className="flex items-center gap-2 text-sm font-medium">{t.offer(f.id) && <span aria-hidden className={cn('size-2.5 shrink-0 rounded-full border border-black/15', chipDe(f.id))} />}<span className="truncate">{f.name}</span></span>
            <span className="tnum block text-[13px] text-muted-foreground">{f.on ? plural(n, 'respuesta') : 'Apagado'}</span>
          </button>
        )
      })}
      {onNew && <button type="button" onClick={onNew} className="flex min-h-15 items-center justify-center gap-1.5 rounded-xl border border-dashed border-input text-sm font-medium text-primary hover:bg-primary-soft"><Plus size={15} aria-hidden />Nuevo</button>}
    </div>
  )
}

/** Los formularios: cómo los ve la gente, qué preguntan y quién los ha rellenado. */
export function Formularios({ t, form, go }: { t: Trafico; form: Formulario; go: (v: View, form?: string) => void }) {
  const [nuevo, setNuevo] = useState(false)
  const r = respuestas(t, form.id)
  return (
    <>
      <Eleccion t={t} form={form} onPick={(id) => go('formularios', id)} onNew={() => setNuevo(true)} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
        <Vista key={form.id} t={t} form={form} go={go} />
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Ajustes t={t} form={form} />
          <Card>
            <CardHeader title="Lo que pasa después" text={r.total ? `Últimos 30 días: ${plural(r.total, 'respuesta')}, ${fmtPct(r.p, r.total)} de anuncios` : 'Aún sin respuestas'} />
            <Pasos t={t} form={form} />
            <div className="border-t px-5 py-3"><Button variant="ghost" size="sm" className="-ml-3" onClick={() => go('flujo', form.id)}>Trabajar el flujo<ArrowRight size={14} aria-hidden /></Button></div>
          </Card>
        </div>
      </div>
      <section className="mt-6" aria-label="Respuestas">
        <h2 className="mb-3 text-lg">Quién lo ha rellenado</h2>
        <Contactos key={form.id} t={t} form={form} />
      </section>
      {nuevo && <Nuevo t={t} onClose={(id) => { setNuevo(false); if (id) go('formularios', id) }} />}
    </>
  )
}

function Pasos({ t, form }: { t: Trafico; form: Formulario }) {
  const pasos = flujoDe(form.flow, 'vender').filter((p) => (p.kind === 'correo' || p.kind === 'persona') && p.row === 0)
  return (
    <ol className="border-t px-5 py-4">
      {pasos.map((p, i) => {
        const key = claveCorreo(form.id, form.flow, 'vender', p.id), off = p.kind === 'correo' && (!t.auto.correos || t.paused.includes(key)), Icon = p.kind === 'correo' ? Mail : Phone
        return (
          <li key={p.id} className={cn('relative flex gap-3.5 pb-4 last:pb-0', off && 'opacity-60')}>
            {i < pasos.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />}
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-full', p.kind === 'persona' ? 'bg-primary text-primary-foreground' : 'bg-primary-soft text-primary')}><Icon size={15} aria-hidden /></span>
            <span className="min-w-0 text-sm"><span className="block text-[13px] text-muted-foreground">{p.when}</span><span className="block font-medium">{p.title}</span>{off && <span className="block text-soft">En pausa: no sale.</span>}</span>
          </li>
        )
      })}
    </ol>
  )
}

/** Textos y preguntas. Se ven al momento en la página. */
function Ajustes({ t, form }: { t: Trafico; form: Formulario }) {
  const [otra, setOtra] = useState('')
  const oferta = t.offer(form.id)
  const pon = (questions: Pregunta[]) => t.setForm(form.id, { questions })
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!otra.trim()) return
    pon([...form.questions, { id: `p-${Date.now().toString(36)}`, label: otra.trim(), type: 'texto', on: true }])
    setOtra('')
  }
  return (
    <Card>
      <CardHeader title="Qué pregunta" action={<label className="flex items-center gap-2 pt-0.5 text-[13px] text-soft"><Switch checked={form.on} onCheckedChange={(on: boolean) => t.setForm(form.id, { on }, { text: on ? 'Formulario encendido' : 'Formulario apagado', detail: form.name })} aria-label="Formulario encendido" />{form.on ? 'Encendido' : 'Apagado'}</label>} />
      <div className="grid gap-3 border-t px-5 py-4">
        {oferta ? <p className="text-[13px] text-muted-foreground">El título, la duración y lo que incluye se cambian en <Link to={`/trafico/contenido?vista=ofertas&oferta=${form.id}`} className="font-medium text-primary hover:underline">su oferta</Link>.</p> : <Campo label="Título"><Input value={form.title} onChange={(e) => t.setForm(form.id, { title: e.target.value })} /></Campo>}
        <Campo label="Texto del botón"><Input value={form.button} onChange={(e) => t.setForm(form.id, { button: e.target.value })} /></Campo>
      </div>
      <ul className="divide-y border-t">
        <li className="flex items-center gap-3 px-5 py-2.5 text-sm"><span className="flex-1">Nombre, correo y teléfono</span><span className="text-[13px] text-muted-foreground">Siempre</span></li>
        {form.questions.map((q) => (
          <li key={q.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
            <span className="min-w-0 flex-1"><span className="block">{q.label}</span>{(q.options || q.type === 'agenda') && <span className="block truncate text-[13px] text-muted-foreground">{q.options?.join(' · ') ?? 'Enseña las fechas libres de la agenda'}</span>}</span>
            {q.id.startsWith('p-') && <Button variant="ghost" size="icon-sm" aria-label={`Quitar «${q.label}»`} onClick={() => pon(form.questions.filter((x) => x.id !== q.id))}><X size={15} /></Button>}
            <Switch checked={q.on} onCheckedChange={(on: boolean) => pon(form.questions.map((x) => (x.id === q.id ? { ...x, on } : x)))} aria-label={`Preguntar «${q.label}»`} />
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2 border-t px-5 py-3"><Input value={otra} onChange={(e) => setOtra(e.target.value)} aria-label="Pregunta nueva" placeholder="Añadir una pregunta" /><Button type="submit" variant="outline" disabled={!otra.trim()}><Plus size={15} aria-hidden />Añadir</Button></form>
    </Card>
  )
}

/** La página tal como la ve la gente. Se puede rellenar: crea un lead de prueba. */
function Vista({ t, form, go }: { t: Trafico; form: Formulario; go: (v: View, form?: string) => void }) {
  const { skin } = useHub()
  const preguntas = form.questions.filter((q) => q.on)
  const [data, setData] = useState({ name: 'Paula Ejemplo', email: 'paula@ejemplo.es', phone: '600 000 000' })
  const [resp, setResp] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState(false)
  const [net, setNet] = useState<NetId>('linkedin')
  const [sent, setSent] = useState<{ name: string; consent: boolean; fechas?: string } | null>(null)
  const { ds } = useHub()
  const reservar = useReservar()
  const oferta = t.offer(form.id) ?? t.offer(form.service ?? ''), landing = t.offer(form.id) && t.landings.find((l) => l.id === oferta?.landing)
  const libres = huecos(ds, oferta, 4)
  const de = (q: Pregunta) => (q.type === 'agenda' ? resp[q.id] ?? '' : resp[q.id] ?? q.options?.[0] ?? '')
  /** Días elegidos: un hueco de la lista o, en una charla, la fecha del evento si está libre. */
  const elegido = (): Hueco | undefined => { for (const q of preguntas) { const v = de(q); if (q.type === 'agenda') { const h = libres.find((x) => x.from === v); if (h) return h } if (q.type === 'fecha' && v && oferta) { const personId = quien(ds, oferta, v); if (personId) return { from: v, to: masDias(v, (oferta.dias?.[0] ?? 1) - 1), personId } } } }
  const field = (key: keyof typeof data, label: string, type: string) => <label className="block text-sm font-medium">{label}<Input required type={type} autoComplete="off" value={data[key]} onChange={(e) => setData({ ...data, [key]: e.target.value })} className="mt-1 h-11 font-normal" /></label>
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const hueco = elegido()
    const answers = preguntas.map((q) => (q.type === 'agenda' ? (hueco ? textoHueco(hueco) : 'Fechas por ver') : q.type === 'fecha' && de(q) ? fmtDate(de(q)) : de(q))).filter(Boolean)
    const id = t.addLead({ ...data, interest: interesDe(resp.interes), consent, net }, form, answers)
    if (hueco && oferta) reservar(oferta, hueco, data.name, id)
    setSent({ name: data.name.split(' ')[0], consent, fechas: hueco && textoHueco(hueco) })
  }
  const primero = flujoDe(form.flow, interesDe(resp.interes)).find((p) => p.col === 2 && p.row === 0)!
  return (
    <section aria-label="Página del formulario" className="min-w-0">
      <div className="overflow-hidden rounded-xl border bg-card shadow-card">
        {landing && oferta ? <Portada t={t} landing={landing} oferta={oferta} onPick={(id) => go('formularios', id)} /> : <div className="on-dark grid items-center gap-5 bg-sidebar p-6 text-sidebar-foreground sm:grid-cols-[minmax(0,1fr)_11rem]">
          <div>
            <p className="text-sm text-sidebar-muted">{skin.company}</p>
            <p className="font-heading mt-2 text-2xl leading-tight font-semibold tracking-tight">{form.title}</p>
            <p className="mt-2 text-sm text-sidebar-muted">{form.text}</p>
          </div>
          <img src={`/shared/img/${form.img}.webp`} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
        </div>}
        {!form.on ? <p className="p-6 text-soft">Este formulario está apagado: quien entra ve la página, pero no puede enviarlo.</p> : sent ? (
          <div role="status" className="p-6">
            <p className="font-heading text-lg font-semibold">Gracias, {sent.name}</p>
            <p className="mt-1 text-soft">{form.flow === 'ebook' ? (sent.consent ? 'Recibe el ebook y, después, los correos de su flujo.' : 'No ha marcado la casilla: recibe el ebook y nada más.') : `Lo siguiente es «${primero.title}», ${primero.when.toLowerCase()}. ${sent.consent ? 'Ha dado permiso para recibir otras ofertas.' : 'Solo se le contesta a lo que ha pedido.'}`}</p>
            {sent.fechas && <p className="mt-2 text-sm"><strong className="font-semibold">{sent.fechas}</strong> queda apartado en el calendario, por confirmar.</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => go('flujo', form.id)}>Ver su recorrido<ArrowRight size={15} aria-hidden /></Button>
              <Button variant="outline" onClick={() => { setSent(null); setConsent(false) }}>Probar otra vez</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4 p-6 sm:grid-cols-2">
            <div className="sm:col-span-2">{field('name', 'Nombre', 'text')}</div>
            {field('email', 'Correo', 'email')}
            {field('phone', 'Teléfono', 'tel')}
            {preguntas.map((q) => q.options ? (
              <fieldset key={q.id} className="sm:col-span-2">
                <legend className="mb-1.5 text-sm font-medium">{q.label}</legend>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((o) => (
                    <label key={o} className={cn('cursor-pointer rounded-lg border px-3 py-2 text-sm has-focus-visible:outline-2 has-focus-visible:outline-ring', de(q) === o ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-input')}>
                      <input type="radio" name={q.id} className="sr-only" checked={de(q) === o} onChange={() => setResp({ ...resp, [q.id]: o })} />{o}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : q.type === 'agenda' ? (libres.length > 0 && <fieldset key={q.id} data-agenda className="sm:col-span-2"><legend className="mb-1.5 text-sm font-medium">{q.label}</legend><div className="flex flex-wrap gap-2">{[...libres.map((h) => ({ v: h.from, label: textoHueco(h) })), { v: '', label: 'Otras fechas' }].map((o) => <label key={o.v} className={cn('tnum cursor-pointer rounded-lg border px-3 py-2 text-sm has-focus-visible:outline-2 has-focus-visible:outline-ring', de(q) === o.v ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-input')}><input type="radio" name={q.id} className="sr-only" checked={de(q) === o.v} onChange={() => setResp({ ...resp, [q.id]: o.v })} />{o.label}</label>)}</div></fieldset>
            ) : <label key={q.id} className="block text-sm font-medium">{q.label}<Input type={q.type === 'fecha' ? 'date' : 'text'} value={de(q)} onChange={(e) => setResp({ ...resp, [q.id]: e.target.value })} className="mt-1 h-11 font-normal" />{q.type === 'fecha' && de(q) && oferta?.dias && <span className={cn('mt-1 block text-[13px] font-normal', quien(ds, oferta, de(q)) ? 'text-ok' : 'text-warn')}>{quien(ds, oferta, de(q)) ? 'Ese día está libre' : 'Ese día no podemos: te propondremos otros'}</span>}</label>)}
            <label className="flex cursor-pointer items-start gap-3 text-sm sm:col-span-2">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-primary" />
              <span>Quiero recibir también consejos y ofertas de {skin.company} por correo. Puedo darme de baja cuando quiera. <span className="text-muted-foreground">(Opcional)</span></span>
            </label>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
              <Button type="submit" size="lg" disabled={!form.button.trim()}>{form.button}</Button>
              <Picker label="Llega desde" value={net} onChange={setNet} options={NETS.map((n) => ({ value: n.id, label: n.name }))} trigger={<span><span className="font-normal text-muted-foreground">Probar como si llegara desde </span>{NETS.find((n) => n.id === net)!.name}</span>} />
              <p className="w-full text-[13px] text-muted-foreground">Es una demo: no escribas datos reales. No se envía ni se guarda nada.</p>
            </div>
          </form>
        )}
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">{form.service ? <>Quien lo rellena entra en Leads con el servicio <ServicioChip id={form.service} /></> : 'El servicio que se le ofrece depende de lo que quiera mejorar.'}{t.campaigns.some((c) => c.form === form.id && c.status === 'activa') && <Badge tone="ok">Con anuncios en marcha</Badge>}</p>
    </section>
  )
}

function Nuevo({ t, onClose }: { t: Trafico; onClose: (id?: string) => void }) {
  const [name, setName] = useState('')
  const [service, setService] = useState<Servicio>('taller')
  const [text, setText] = useState('')
  const save = () => {
    const base = t.forms.find((f) => f.id === service)!
    onClose(t.addForm({ ...base, name: name.trim(), title: name.trim(), text: text.trim() || base.text, service, on: true, questions: base.questions.map((q) => ({ ...q, on: true })) }))
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Formulario nuevo" text="Empieza con las preguntas y los correos de su servicio. Después los cambias.">
      <div className="grid gap-3">
        <Campo label="Nombre"><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Taller de enero" /></Campo>
        <Campo label="Servicio"><Select value={service} onChange={setService} options={SERVICIOS.map((s) => ({ value: s.id, label: s.label }))} /></Campo>
        <Campo label="Texto de la página (opcional)"><Textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} /></Campo>
      </div>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => onClose()}>Cancelar</Button><Button disabled={!name.trim()} onClick={save}>Crear formulario</Button></div>
    </Dialog>
  )
}
