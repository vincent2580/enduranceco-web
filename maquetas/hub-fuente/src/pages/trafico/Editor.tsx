import { IA } from '@/nombre-asistente'
import { ArrowLeft, ChevronLeft, ChevronRight, Copy, Pause, Play, Plus, Sparkles, Trash2, Upload } from 'lucide-react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { PersonChip } from '@/components/shared'
import { toast } from '@/components/toast'
import { Badge, Button, Card, CardHeader, Input, Picker, Textarea } from '@/components/ui'
import { TODAY, toDay, wd } from '@/data/build'
import { type Format, FORMATS, type Media, MEDIA_IA, type NetId, netOf, NETS, type Piece, type Scene, sceneId, type TextStyle } from '@/data/trafico'
import { fmtDay } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Trafico } from '@/state/trafico'
import { Lienzo } from './Lienzo'
import { fmtNum, Net, STATUS, useOwners } from './util'

type Step = 'guion' | 'montaje' | 'publicar'
const STEPS: { id: Step; label: string }[] = [
  { id: 'guion', label: '1. Guion' },
  { id: 'montaje', label: '2. Montaje' },
  { id: 'publicar', label: '3. Textos y fecha' },
]
const FIRST: Record<Piece['status'], Step> = { guion: 'guion', montaje: 'montaje', revision: 'montaje', programada: 'publicar', publicada: 'publicar' }
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/** Botones en fila para elegir una opción corta. */
function Opciones<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-[13px] font-medium">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={cn('h-9 rounded-lg border px-3 text-[13px]', value === o.value ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-input hover:bg-muted')}>{o.label}</button>)}
      </div>
    </div>
  )
}

export function Editor({ piece: p, t, onClose }: { piece: Piece; t: Trafico; onClose: () => void }) {
  const owner = useOwners()[p.owner]
  const [step, setStep] = useState<Step>(FIRST[p.status])
  const done = p.status === 'publicada'
  const scenes = (list: Scene[]) => t.updatePiece(p.id, { scenes: list })
  const change = (id: string, patch: Partial<Scene>) => scenes(p.scenes.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  const next = (status: Piece['status'], to: Step, text: string) => {
    t.updatePiece(p.id, { status }, { text, detail: p.title })
    setStep(to)
  }
  return (
    <>
      <button type="button" onClick={onClose} className="mb-3 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"><ArrowLeft size={15} aria-hidden />Volver a Tráfico</button>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground"><Badge tone={STATUS[p.status].tone}>{STATUS[p.status].label}</Badge>{FORMATS[p.format].label}<PersonChip id={owner.id} size={18} /></div>
          <h1 className="text-2xl">{p.title}</h1>
        </div>
        {p.status === 'guion' && <Button onClick={() => next('montaje', 'montaje', 'Guion aprobado')}>Dar por bueno el guion</Button>}
        {p.status === 'montaje' && <Button onClick={() => next('revision', 'publicar', 'Enviada a revisión')}>Pasar a revisión</Button>}
        {p.status === 'revision' && step !== 'publicar' && <Button onClick={() => setStep('publicar')}>Revisar textos y fecha</Button>}
      </header>
      <div role="group" aria-label="Pasos" className="mb-5 flex gap-1 overflow-x-auto border-b [scrollbar-width:none]">
        {STEPS.map((s) => <button key={s.id} type="button" aria-current={step === s.id ? 'step' : undefined} onClick={() => setStep(s.id)} className={cn('-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium -outline-offset-2', step === s.id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>{s.label}</button>)}
      </div>
      {done && <p className="mb-5 rounded-xl bg-ok-soft px-4 py-3 text-sm text-ok">Publicada {fmtDay(p.date!)}. {fmtNum(p.stats!.reach)} de alcance, {fmtNum(p.stats!.visits)} visitas a la web y {p.stats!.leads} descargas del ebook. Lo que cambies aquí no cambia lo publicado.</p>}
      {step === 'guion' && <Guion p={p} change={change} scenes={scenes} />}
      {step === 'montaje' && <Montaje p={p} t={t} change={change} scenes={scenes} />}
      {step === 'publicar' && <Publicar p={p} t={t} />}
    </>
  )
}

type EditProps = { p: Piece; change: (id: string, patch: Partial<Scene>) => void; scenes: (list: Scene[]) => void }

const newScene = (from: Scene): Scene => ({ ...from, id: sceneId(), role: 'Escena nueva', sec: 5, say: '', see: '', text: 'Texto nuevo', x: 50, y: 74, size: 'm', style: 'franja' })

function Guion({ p, change, scenes }: EditProps) {
  const total = p.scenes.reduce((n, s) => n + s.sec, 0)
  const spoken = p.scenes.reduce((n, s) => n + words(s.say), 0)
  // Unas 150 palabras por minuto, a ritmo de conversación.
  const need = Math.round(spoken / 2.5)
  const long = need > total * 1.15
  const hook = p.scenes[0]
  const hooks = [`${hook.text.replace(/[.«»]/g, '')}: esto es lo que casi nadie hace.`, `¿Te suena? ${hook.say}`, `Hoy, una sola cosa. ${hook.say}`]
  const [offer, setOffer] = useState<string[] | null>(null)
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
      <ol className="grid min-w-0 gap-3">
        {p.scenes.map((s, i) => (
          <li key={s.id} className="rounded-xl border bg-card p-4 shadow-card">
            <div className="mb-3 flex items-center gap-3">
              <h2 className="flex-1 text-base">{s.role}</h2>
              <label className="flex items-center gap-2 text-[13px] text-muted-foreground"><Input type="number" min={1} max={60} value={s.sec} aria-label={`Segundos de ${s.role}`} onChange={(e) => change(s.id, { sec: Math.min(60, Math.max(1, Number(e.target.value) || 1)) })} className="tnum h-8 w-16 px-2" />segundos</label>
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <label className="block text-[13px] text-muted-foreground">Lo que se dice<Textarea rows={3} value={s.say} onChange={(e) => change(s.id, { say: e.target.value })} className="mt-1 text-[15px]" /></label>
              <div className="grid content-start gap-3">
                <label className="block text-[13px] text-muted-foreground">Texto en pantalla<Input value={s.text} onChange={(e) => change(s.id, { text: e.target.value })} className="mt-1" /></label>
                <label className="block text-[13px] text-muted-foreground">Lo que se ve<Input value={s.see} onChange={(e) => change(s.id, { see: e.target.value })} className="mt-1" /></label>
              </div>
            </div>
            {i === 0 && (
              <div className="mt-3">
                <Button size="sm" variant="soft" onClick={() => setOffer(offer ? null : hooks)}><Sparkles size={14} aria-hidden />{offer ? 'Cerrar propuestas' : 'Proponer otros ganchos'}</Button>
                {offer && <ul className="mt-2 grid gap-1.5">{offer.map((h) => <li key={h}><button type="button" onClick={() => { change(s.id, { say: h }); setOffer(null) }} className="w-full rounded-lg border px-3 py-2 text-left text-sm hover:border-primary hover:bg-primary-soft">{h}</button></li>)}</ul>}
              </div>
            )}
          </li>
        ))}
        <li><Button variant="outline" className="border-dashed" onClick={() => scenes([...p.scenes.slice(0, -1), { ...newScene(p.scenes[p.scenes.length - 1]), mediaId: 'taller' }, p.scenes[p.scenes.length - 1]])}><Plus size={15} aria-hidden />Añadir escena antes del cierre</Button></li>
      </ol>
      <Card className="lg:sticky lg:top-20">
        <CardHeader title={`${total} segundos`} text={`${spoken} palabras habladas`} />
        <p className={cn('mx-5 mb-5 rounded-lg px-3 py-2.5 text-sm', long ? 'bg-warn-soft text-warn' : 'bg-ok-soft text-ok')}>{long ? `Para decirlo sin correr hacen falta unos ${need} segundos. Acorta el texto o alarga las escenas.` : 'El texto cabe en el tiempo, a ritmo de conversación.'}</p>
      </Card>
    </div>
  )
}

function Montaje({ p, t, change, scenes }: EditProps & { t: Trafico }) {
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [bank, setBank] = useState<'propio' | 'stock' | 'ia'>('propio')
  const [ask, setAsk] = useState('')
  const [made, setMade] = useState<Media[]>([])
  const file = useRef<HTMLInputElement>(null)
  const i = Math.min(at, p.scenes.length - 1)
  const s = p.scenes[i]
  const all = [...t.media, ...MEDIA_IA]
  const mediaOf = (x: Scene) => all.find((m) => m.id === x.mediaId)
  const total = p.scenes.reduce((n, x) => n + x.sec, 0)

  useEffect(() => {
    if (!playing) return
    const id = setTimeout(() => {
      if (i < p.scenes.length - 1) setAt(i + 1)
      else setPlaying(false)
    }, s.sec * 1000)
    return () => clearTimeout(id)
  }, [playing, i, s.sec, p.scenes.length])

  const swap = (to: number) => {
    const list = [...p.scenes]
    ;[list[i], list[to]] = [list[to], list[i]]
    scenes(list)
    setAt(to)
  }
  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!/^(image|video)\//.test(f.type)) return toast('Ese archivo no sirve', { detail: 'Elige una foto o un vídeo.' })
    const m = t.addMedia({ name: f.name, src: URL.createObjectURL(f), kind: 'propio', video: f.type.startsWith('video/') })
    change(s.id, { mediaId: m.id })
  }
  const list = bank === 'ia' ? made : t.media.filter((m) => m.kind === bank)

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-start">
        <div className="flex min-w-0 flex-col items-center justify-center rounded-xl border bg-muted px-4 py-5">
          <Lienzo key={playing ? `play-${s.id}` : 'edit'} scene={s} media={mediaOf(s)} format={p.format} playing={playing} onMove={playing ? undefined : (x, y) => change(s.id, { x, y })} className={cn('w-full', p.format === 'vertical' ? 'max-w-[17.5rem]' : p.format === 'carrusel' ? 'max-w-[24rem]' : 'max-w-[40rem]')} />
          <div className="mt-4 flex items-center gap-3">
            <Button variant="outline" onClick={() => { if (!playing && i === p.scenes.length - 1) setAt(0); setPlaying(!playing) }}>{playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{playing ? 'Parar' : 'Ver cómo queda'}</Button>
            <span className="tnum text-[13px] text-muted-foreground">Escena {i + 1} de {p.scenes.length} · {total} s</span>
          </div>
        </div>

        <Card>
          <div className="grid gap-4 p-5">
            <label className="block text-[13px] font-medium">Texto en pantalla<Textarea rows={2} value={s.text} onChange={(e) => change(s.id, { text: e.target.value })} className="mt-1.5 font-normal" /></label>
            <div className="flex flex-wrap gap-x-6 gap-y-4">
              <Opciones label="Tamaño" value={s.size} onChange={(size) => change(s.id, { size })} options={[{ value: 's', label: 'Pequeño' }, { value: 'm', label: 'Medio' }, { value: 'l', label: 'Grande' }]} />
              <Opciones<TextStyle> label="Estilo" value={s.style} onChange={(style) => change(s.id, { style })} options={[{ value: 'limpio', label: 'Limpio' }, { value: 'franja', label: 'Franja' }, { value: 'cian', label: 'Destacado' }]} />
            </div>
            <label className="block text-[13px] font-medium">Encuadre de la foto<input type="range" min={0} max={100} value={s.frame} onChange={(e) => change(s.id, { frame: Number(e.target.value) })} className="mt-2 block w-full accent-primary" /></label>
          </div>
          <div className="border-t p-5">
            <Opciones label="Foto o vídeo" value={bank} onChange={setBank} options={[{ value: 'propio', label: 'Nuestros' }, { value: 'stock', label: 'De stock' }, { value: 'ia', label: 'Crear con IA' }]} />
            {bank === 'ia' && (
              <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!ask.trim()) return; const m = MEDIA_IA[made.length % MEDIA_IA.length]; if (!made.includes(m)) setMade([...made, m]); change(s.id, { mediaId: m.id }) }}>
                <Input value={ask} onChange={(e) => setAsk(e.target.value)} aria-label="Qué quieres ver" placeholder="Dos personas negociando en una mesa" />
                <Button type="submit" variant="soft" disabled={!ask.trim()}>Crear</Button>
              </form>
            )}
            {bank === 'ia' && <p className="mt-2 text-[13px] text-muted-foreground">Demo: enseña un dibujo de muestra, no lo que escribas.</p>}
            <div className="mt-3 grid grid-cols-4 gap-2">
              {bank === 'propio' && (
                <>
                  <button type="button" onClick={() => file.current!.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input text-[13px] text-primary hover:bg-primary-soft"><Upload size={17} aria-hidden />Subir</button>
                  <input ref={file} type="file" accept="image/*,video/*" onChange={upload} className="hidden" aria-label="Subir foto o vídeo" />
                </>
              )}
              {list.map((m) => (
                <button key={m.id} type="button" title={m.name} aria-label={m.name} aria-pressed={s.mediaId === m.id} onClick={() => change(s.id, { mediaId: m.id })} className={cn('aspect-square overflow-hidden rounded-lg border-2', s.mediaId === m.id ? 'border-primary' : 'border-transparent hover:border-input')}>
                  {m.video ? <video src={m.src} muted playsInline className="size-full object-cover" /> : <img src={m.src} alt="" loading="lazy" className="size-full object-cover" />}
                </button>
              ))}
            </div>
            {bank === 'propio' && <p className="mt-2 text-[13px] text-muted-foreground">Lo que subas se queda en tu navegador y se borra al recargar.</p>}
          </div>
        </Card>
      </div>

      <section aria-label="Escenas" className="rounded-xl border bg-card p-4 shadow-card">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <h2 className="mr-auto text-base">{s.role}, {s.sec} s</h2>
          <Button size="icon-sm" variant="ghost" aria-label="Mover antes" title="Mover antes" disabled={i === 0} onClick={() => swap(i - 1)}><ChevronLeft size={17} /></Button>
          <Button size="icon-sm" variant="ghost" aria-label="Mover después" title="Mover después" disabled={i === p.scenes.length - 1} onClick={() => swap(i + 1)}><ChevronRight size={17} /></Button>
          <Button size="icon-sm" variant="ghost" aria-label="Duplicar escena" title="Duplicar escena" onClick={() => { scenes([...p.scenes.slice(0, i + 1), { ...s, id: sceneId() }, ...p.scenes.slice(i + 1)]); setAt(i + 1) }}><Copy size={16} /></Button>
          <Button size="icon-sm" variant="ghost" aria-label="Quitar escena" title="Quitar escena" disabled={p.scenes.length < 2} onClick={() => { scenes(p.scenes.filter((x) => x.id !== s.id)); setAt(Math.max(0, i - 1)) }}><Trash2 size={16} /></Button>
          <Picker<Format> label="Formato" value={p.format} onChange={(format) => t.updatePiece(p.id, { format })} align="end" className="ml-1" options={(Object.keys(FORMATS) as Format[]).map((f) => ({ value: f, label: FORMATS[f].label, hint: FORMATS[f].hint }))} />
        </div>
        <ol className="flex gap-1.5 overflow-x-auto pb-1">
          {p.scenes.map((x, k) => {
            const m = mediaOf(x)
            return (
              <li key={x.id} className="min-w-20" style={{ flex: `${x.sec} 1 0%` }}>
                <button type="button" aria-pressed={k === i} aria-label={`${x.role}, ${x.sec} segundos`} onClick={() => { setPlaying(false); setAt(k) }} className={cn('relative block h-16 w-full overflow-hidden rounded-lg border-2 bg-sidebar -outline-offset-2', k === i ? 'border-primary' : 'border-transparent')}>
                  {m && !m.video && <img src={m.src} alt="" loading="lazy" className="size-full object-cover opacity-55" />}
                  <span className="tnum absolute inset-x-1.5 bottom-1 truncate text-left text-xs font-medium text-white">{x.role} · {x.sec} s</span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

function Publicar({ p, t }: { p: Piece; t: Trafico }) {
  const [net, setNet] = useState<NetId>(p.nets[0] ?? 'linkedin')
  const [date, setDate] = useState(p.date ?? wd(2))
  const [time, setTime] = useState(p.time)
  const cur = p.nets.includes(net) ? net : p.nets[0]
  const text = (cur && p.captions[cur]) ?? ''
  const over = NETS.filter((n) => p.nets.includes(n.id) && (p.captions[n.id] ?? '').length > n.limit)
  const now = toDay(TODAY)
  const closed = p.status === 'publicada'
  const toggle = (id: NetId) => {
    const on = p.nets.includes(id)
    const nets = on ? p.nets.filter((n) => n !== id) : NETS.map((n) => n.id).filter((n) => n === id || p.nets.includes(n))
    const hook = p.scenes[0].say
    t.updatePiece(p.id, { nets, captions: { ...p.captions, ...(on || p.captions[id] ? {} : { [id]: `${hook}\n\nDescarga el ebook gratis: enlace en el perfil.` }) } })
    if (!on) setNet(id)
  }
  const problem = !p.nets.length ? 'Elige al menos una red.' : over.length ? `El texto de ${over.map((n) => n.name).join(' y ')} es demasiado largo.` : !date || date < now ? 'Elige una fecha de hoy en adelante.' : !time ? 'Elige una hora.' : p.status === 'guion' || p.status === 'montaje' ? 'Primero pásala a revisión, arriba.' : null
  const missing = p.scenes.some((s) => /\[.+\]/.test(s.say + s.text))
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
      <Card>
        <CardHeader title="Un texto para cada red" text={`${IA.El} los adapta; cámbialos como quieras`} />
        <fieldset disabled={closed} className="border-t px-5 py-4">
          <legend className="sr-only">Redes en las que se publica</legend>
          <div className="flex flex-wrap gap-2">
            {NETS.map((n) => (
              <label key={n.id} className={cn('flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-ring', p.nets.includes(n.id) ? 'border-primary bg-primary-soft' : 'border-input text-muted-foreground')}>
                <input type="checkbox" checked={p.nets.includes(n.id)} onChange={() => toggle(n.id)} className="size-4 accent-primary" />{n.name}
              </label>
            ))}
          </div>
        </fieldset>
        {cur ? (
          <div className="px-5 pb-5">
            <div role="group" aria-label="Texto de" className="mb-2 flex flex-wrap gap-1.5">
              {p.nets.map((id) => <button key={id} type="button" aria-pressed={id === cur} aria-label={`Texto de ${netOf(id).name}`} onClick={() => setNet(id)} className={cn('rounded-lg p-1.5', id === cur ? 'bg-primary-soft ring-2 ring-primary' : 'hover:bg-muted')}><Net id={id} /></button>)}
            </div>
            <Textarea rows={11} readOnly={closed} aria-label={`Texto para ${netOf(cur).name}`} value={text} onChange={(e) => t.updatePiece(p.id, { captions: { ...p.captions, [cur]: e.target.value } })} className="text-[15px] leading-relaxed" />
            <p className={cn('tnum mt-1.5 text-[13px]', text.length > netOf(cur).limit ? 'font-medium text-bad' : 'text-muted-foreground')}>{netOf(cur).name}: {fmtNum(text.length)} de {fmtNum(netOf(cur).limit)} caracteres</p>
          </div>
        ) : <p className="px-5 pb-5 text-sm text-muted-foreground">Elige una red para escribir su texto.</p>}
      </Card>
      {!closed && (
        <Card>
          <CardHeader title={p.status === 'programada' ? `Sale ${fmtDay(p.date!)}, ${p.time}` : 'Cuándo se publica'} text={p.status === 'programada' ? 'Aprobada. Si cambias algo, vuelve a revisión.' : 'Nada sale sin vuestro visto bueno'} />
          <div className="grid gap-4 border-t p-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium">Día<Input type="date" min={now} value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 font-normal" /></label>
              <label className="block text-[13px] font-medium">Hora<Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1.5 font-normal" /></label>
            </div>
            {problem ? <p className="rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn">{problem}</p> : missing && <p className="rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn">El guion aún tiene partes entre corchetes por completar.</p>}
            <Button disabled={!!problem || missing || (p.status === 'programada' && date === p.date && time === p.time)} onClick={() => t.updatePiece(p.id, { status: 'programada', date, time }, { text: 'Aprobada y programada (simulado)', detail: `${p.title}, ${fmtDay(date)} a las ${time}` })}>{p.status === 'programada' ? 'Cambiar la fecha' : 'Aprobar y programar'}</Button>
            {p.status === 'programada' && <Button variant="ghost" onClick={() => t.updatePiece(p.id, { status: 'revision', date: null }, { text: 'Quitada del calendario', detail: p.title })}>Quitar del calendario</Button>}
          </div>
        </Card>
      )}
    </div>
  )
}
