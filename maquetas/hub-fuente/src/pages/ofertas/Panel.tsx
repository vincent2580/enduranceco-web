import { ArrowRight, CalendarPlus, ClipboardList, FolderKanban, PenLine, Plus, Target, UserPlus, Workflow } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAbrir } from '@/components/acciones/Acciones'
import { Responsables } from '@/components/responsables'
import { ServicioChip } from '@/components/servicio'
import { Badge, Button, Card, CardHeader, Input, Switch, Textarea } from '@/components/ui'
import { correosDe } from '@/data/flujo'
import { duracion, type Oferta } from '@/data/ofertas'
import { fmtDate, fmtMoney, plural } from '@/lib/format'
import { huecos, textoHueco } from '@/lib/huecos'
import { personOf, realProjects } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useLeads } from '@/state/leads'
import { useTrafico } from '@/state/trafico'
import { Campo, Select } from '../slack/campos'
import { respuestas } from '../trafico/Formularios'
import { Colores, Dias, OfertaNueva } from './Nueva'
import { comparten, VistaCorreo, VistaLanding } from './Pagina'

const GRUPOS = [
  { kind: 'servicio' as const, title: 'Servicios', text: 'Ocupan días de vuestra agenda' },
  { kind: 'infoproducto' as const, title: 'Infoproductos', text: 'Sin límite: cada persona va a su ritmo' },
]
/** Todo lo que se ofrece: se elige arriba y se cambia abajo. Vale igual en «Ofertas» que dentro de Contenido. */
export function Ofertas({ nueva, onNueva }: { nueva?: boolean; onNueva?: (v: boolean) => void }) {
  const { ds } = useHub()
  const t = useTrafico()
  const [params, setParams] = useSearchParams()
  const [abre, setAbre] = useState(false)
  const o = t.offer(params.get('oferta') ?? '') ?? t.offers[0]
  const pick = (id: string) => { const q = new URLSearchParams(params); q.set('oferta', id); setParams(Object.fromEntries(q)) }
  const crear = (v: boolean) => (onNueva ? onNueva(v) : setAbre(v))
  return (
    <>
      <div className="mb-5 grid gap-5">
        {GRUPOS.map((g) => (
          <section key={g.kind} aria-label={g.title}>
            <h2 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-base">{g.title}<span className="font-sans text-[13px] font-normal tracking-normal text-muted-foreground">{g.text}</span></h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))]">
              {t.offers.filter((x) => x.kind === g.kind).map((x) => { const h = huecos(ds, x, 1)[0]; return (
                <button key={x.id} type="button" data-oferta={x.id} aria-pressed={x.id === o.id} onClick={() => pick(x.id)} className={cn('rounded-xl border bg-card px-4 py-3 text-left transition-colors', x.id === o.id ? 'border-primary ring-1 ring-primary' : 'hover:border-ring', !x.on && 'opacity-60')}>
                  <span className="flex items-center justify-between gap-2"><ServicioChip id={x.id} className="text-[13px]" />{!x.on && <Badge>Retirada</Badge>}</span>
                  <span className="mt-2 block text-sm font-medium">{duracion(x)}</span>
                  <span className="block text-[13px] text-muted-foreground">{x.kind === 'infoproducto' ? 'Siempre disponible' : !x.dias ? 'Se acuerda en la demo' : h ? `Libre desde el ${fmtDate(h.from)}` : 'Sin huecos en cuatro meses'}</span>
                </button>
              ) })}
              {g.kind === 'servicio' && <button type="button" onClick={() => crear(true)} className="flex min-h-20 items-center justify-center gap-1.5 rounded-xl border border-dashed border-input text-sm font-medium text-primary hover:bg-primary-soft"><Plus size={15} aria-hidden />Oferta nueva</button>}
            </div>
          </section>
        ))}
      </div>
      <Detalle key={o.id} o={o} pick={pick} />
      {(nueva || abre) && <OfertaNueva onClose={(id) => { crear(false); if (id) pick(id) }} />}
    </>
  )
}

function Detalle({ o, pick }: { o: Oferta; pick: (id: string) => void }) {
  const t = useTrafico()
  const { ds } = useHub()
  const [vista, setVista] = useState<'landing' | 'correo'>('landing')
  const set = (p: Partial<Oferta>) => t.setOffer(o.id, p), mail = (p: Partial<Oferta['email']>) => set({ email: { ...o.email, ...p } })
  const landing = t.landings.find((l) => l.id === o.landing) ?? t.landings[0], otras = comparten(t, landing).filter((x) => x.id !== o.id)
  const info = o.kind === 'infoproducto'
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
      <div className="grid min-w-0 grid-cols-1 gap-5">
        <Card>
          <CardHeader title={o.label || 'Sin nombre'} text={info ? 'Infoproducto' : 'Servicio'} action={<label className="flex items-center gap-2 pt-0.5 text-[13px] text-soft"><Switch checked={o.on} onCheckedChange={(on: boolean) => t.setOffer(o.id, { on }, { text: on ? 'Vuelve a ofrecerse' : 'Oferta retirada', detail: `${o.label}. Su formulario ${on ? 'se enciende' : 'se apaga'}.` })} aria-label="Se ofrece" />{o.on ? 'Se ofrece' : 'Retirada'}</label>} />
          <div className="grid grid-cols-1 gap-3 border-t px-5 py-4 sm:grid-cols-2">
            <Campo label="Nombre"><Input value={o.label} onChange={(e) => set({ label: e.target.value })} /></Campo>
            <div><span className="mb-1 block text-[13px] font-medium text-soft">Color</span><Colores value={o.tono} onChange={(tono) => set({ tono })} /></div>
            <Campo label="Qué es, en una frase" className="sm:col-span-2"><Input value={o.summary} onChange={(e) => set({ summary: e.target.value })} /></Campo>
            {info ? <Campo label="Horas de contenido"><Input type="number" min={0} step={0.5} value={o.horas ?? ''} onChange={(e) => set({ horas: Number(e.target.value) || undefined })} className="tnum" /></Campo> : <div><span className="mb-1 block text-[13px] font-medium text-soft">Cuántos días dura</span><Dias value={o.dias} onChange={(dias) => set({ dias })} /></div>}
            <Campo label="Precio (opcional)"><Input type="number" min={0} value={o.price ?? ''} placeholder={o.id === 'ebook' ? 'Gratis' : 'Sin poner'} onChange={(e) => set({ price: Number(e.target.value) || undefined })} className="tnum" /></Campo>
            <div><span className="mb-1 block text-[13px] font-medium text-soft">{info ? 'Quién lo lleva' : 'Quién lo da'}</span><Responsables ids={o.who} onChange={(who) => set({ who })} de={o.label} align="start" className="h-10 w-full border border-input bg-card px-2.5 [&>svg]:ml-auto" /></div>
            <Campo label="Qué se pide en el contenido"><Input value={o.cta} onChange={(e) => set({ cta: e.target.value })} /></Campo>
            <Campo label="Qué incluye (una cosa por línea)" className="sm:col-span-2"><Textarea rows={Math.max(3, o.includes.length)} value={o.includes.join('\n')} onChange={(e) => set({ includes: e.target.value.split('\n') })} /></Campo>
          </div>
        </Card>
        {info ? <Ritmo o={o} /> : <Agenda o={o} />}
        <Conexiones o={o} />
      </div>
      <Card className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <h2 className="text-base">Cómo se ve</h2>
          <div role="group" aria-label="Vista" className="inline-flex rounded-lg border bg-muted p-0.5">{([['landing', 'Página'], ['correo', 'Correo']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={vista === id} onClick={() => setVista(id)} className={cn('h-8 rounded-md px-3 text-sm font-medium', vista === id ? 'bg-card text-primary shadow-sm' : 'text-soft')}>{label}</button>)}</div>
        </div>
        <div className="grid grid-cols-1 gap-3 border-t px-5 py-4 sm:grid-cols-2">
          {vista === 'landing' ? <>
            <Campo label="Página" className="sm:col-span-2"><Select value={landing.id} onChange={(id) => set({ landing: id })} options={t.landings.map((l) => ({ value: l.id, label: l.name }))} /></Campo>
            <Campo label="Título"><Input value={landing.title} onChange={(e) => t.setLanding(landing.id, { title: e.target.value })} /></Campo>
            <Campo label="Texto"><Input value={landing.text} onChange={(e) => t.setLanding(landing.id, { text: e.target.value })} /></Campo>
            {otras.length > 0 && <p className="text-[13px] text-muted-foreground sm:col-span-2">La comparte con {otras.map((x) => x.label).join(' y ')}: el título y el texto cambian para todas.</p>}
          </> : <>
            <Campo label="Asunto"><Input value={o.email.subject} onChange={(e) => mail({ subject: e.target.value })} /></Campo>
            <Campo label="Botón"><Input value={o.email.button} onChange={(e) => mail({ button: e.target.value })} /></Campo>
            <Campo label="Texto" className="sm:col-span-2"><Textarea rows={3} value={o.email.text} onChange={(e) => mail({ text: e.target.value })} /></Campo>
            <p className="text-[13px] text-muted-foreground sm:col-span-2">También está en las plantillas al escribir un correo desde una ficha.</p>
          </>}
        </div>
        <div className="px-5 pb-5">{vista === 'landing' ? <VistaLanding t={t} oferta={o} landing={landing} onPick={pick} boton={<Button asChild><Link to={`/trafico/contenido?vista=formularios&formulario=${o.id}`}>{t.forms.find((f) => f.id === o.id)?.button ?? 'Pedir información'}</Link></Button>} /> : <VistaCorreo oferta={o} landing={landing} />}</div>
        {o.price && <p className="border-t px-5 py-3 text-[13px] text-muted-foreground">El precio ({fmtMoney(o.price)}) es para vosotros: no sale en la página ni en el correo.</p>}
        {ds.skin === 'endurance' && !o.on && <p className="border-t px-5 py-3 text-[13px] text-warn">Está retirada: la página no enseña esta opción.</p>}
      </Card>
    </div>
  )
}

/** Los próximos huecos de quien lo da. Reservar uno lo pone en el calendario y deja de estar libre. */
function Agenda({ o }: { o: Oferta }) {
  const { ds } = useHub()
  const { crear } = useAbrir()
  const list = huecos(ds, o, 5)
  const puestas = (ds.items ?? []).filter((i) => i.kind === 'evento' && i.day && !i.done && i.title.startsWith(`${o.label}: `))
  return (
    <Card>
      <CardHeader title="Fechas libres" text={o.dias ? `${plural(o.dias[0], 'día seguido', 'días seguidos')} en la agenda de quien lo da, sin festivos ni vacaciones` : 'Pon cuántos días dura para ver los huecos'} />
      {(list.length > 0 || puestas.length > 0) && <ul className="divide-y border-t">
        {puestas.map((i) => <li key={i.id} data-reservada className="flex items-center gap-3 bg-primary-soft/40 px-5 py-2.5 text-sm"><span className="min-w-0 flex-1"><span className="block truncate font-medium">{i.title}</span><span className="text-[13px] text-muted-foreground">{textoHueco({ from: i.day!, to: i.last ?? i.day! })}, {personOf(ds, i.who[0])?.name}</span></span><Badge tone="primary">Reservado</Badge></li>)}
        {list.map((h) => <li key={h.from} data-hueco className="flex items-center gap-3 px-5 py-2.5 text-sm"><span className="min-w-0 flex-1"><span className="tnum block font-medium">{textoHueco(h)}</span><span className="text-[13px] text-muted-foreground">{personOf(ds, h.personId)?.name}</span></span><Button variant="outline" size="sm" onClick={() => crear({ kind: 'evento', title: `${o.label}: `, day: h.from, last: h.to, time: undefined, who: [h.personId] })}><CalendarPlus size={14} aria-hidden />Reservar</Button></li>)}
      </ul>}
      {o.dias && !list.length && <p className="border-t px-5 py-3 text-sm text-muted-foreground">No hay {plural(o.dias[0], 'día seguido', 'días seguidos')} libres en cuatro meses. Añade a alguien más o mira Horarios.</p>}
      <div className="border-t px-5 py-3"><Button asChild variant="ghost" size="sm" className="-ml-3"><Link to="/equipo/horarios">Ver horarios y vacaciones<ArrowRight size={14} aria-hidden /></Link></Button></div>
    </Card>
  )
}
/** En un infoproducto manda el tiempo de quien lo hace. */
function Ritmo({ o }: { o: Oferta }) {
  const [min, setMin] = useState(20)
  const d = o.horas ? Math.ceil((o.horas * 60) / min) : 0
  return (
    <Card>
      <CardHeader title="Cuánto se tarda" text="Depende del rato que le dedique cada persona al día" />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t px-5 py-4"><label className="flex min-w-48 flex-1 items-center gap-3 text-sm"><input type="range" min={10} max={120} step={5} value={min} onChange={(e) => setMin(Number(e.target.value))} aria-label="Minutos al día" className="flex-1 accent-primary" /><span className="tnum w-24">{min} min al día</span></label><p className="tnum font-heading text-xl font-semibold">{o.horas ? plural(d, 'día') : 'Pon las horas'}</p></div>
    </Card>
  )
}
/** Dónde aparece esta oferta en el resto del CRM. */
function Conexiones({ o }: { o: Oferta }) {
  const { ds, modules } = useHub()
  const t = useTrafico()
  const { rows } = useLeads()
  const f = t.forms.find((x) => x.id === o.id), n = (l: unknown[]) => l.length
  const filas = [
    ...(o.id === 'ebook' ? [] : [
      ...(modules.leads ? [{ icon: UserPlus, label: 'Leads interesados', n: n(rows.filter((l) => l.service === o.id && l.stage !== 'perdido')), to: `/leads?servicio=${o.id}` }] : []),
      { icon: FolderKanban, label: 'Proyectos', n: n(realProjects(ds).filter((p) => p.service === o.id)), to: `/proyectos?servicio=${o.id}` },
    ]),
    ...(modules.trafico ? [
      { icon: ClipboardList, label: 'Respuestas del formulario, este mes', n: f ? respuestas(t, f.id).total : 0, to: `/trafico/contenido?vista=formularios&formulario=${o.id}` },
      { icon: Workflow, label: 'Correos de su flujo', n: f ? n(correosDe(f.flow, 0)) : 0, to: `/trafico/contenido?vista=flujo&formulario=${o.id}` },
      { icon: Target, label: 'Campañas de anuncios', n: n(t.campaigns.filter((c) => c.form === o.id && c.status !== 'terminada')), to: '/trafico/anuncios' },
      { icon: PenLine, label: 'Piezas que llevan aquí', n: n(t.pieces.filter((p) => (p.offer ?? 'ebook') === o.id)), to: '/trafico/contenido?vista=piezas' },
    ] : []),
  ]
  return (
    <Card>
      <CardHeader title="Con qué está conectada" />
      <ul className="divide-y border-t">{filas.map((x) => <li key={x.label}><Link to={x.to} className="flex items-center gap-3 px-5 py-2.5 text-sm hover:bg-muted/60"><x.icon size={16} className="shrink-0 text-primary" aria-hidden /><span className="flex-1">{x.label}</span><span className="tnum font-semibold">{x.n}</span><ArrowRight size={14} className="text-muted-foreground" aria-hidden /></Link></li>)}</ul>
    </Card>
  )
}
