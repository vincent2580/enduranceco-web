import { IA } from '@/nombre-asistente'
import { ChevronDown, ChevronRight, FileText, Forward, Mail, Maximize2, Paperclip, Plus, Reply, ReplyAll, Send, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useDocumento } from '@/components/documento'
import { EmptyState } from '@/components/shared'
import { Badge, Button, Input, Textarea } from '@/components/ui'
import { Ventana } from '@/components/ventana'
import { type Correo, type Hilo, hilosDe, mailsOf } from '@/data/correos'
import { docsOf, firstName, peopleOf } from '@/data/ficha'
import type { Contract, Org } from '@/data/types'
import { fmtWhen, plural } from '@/lib/format'
import { team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'
import { mailDraft } from '../clientes/extra-data'
import { Inicial } from './Inicial'

export type Modo = 'responder' | 'todos' | 'reenviar'
/** Abre la ventana del correo; con `modo`, ya contestando a ese mensaje (o al último). */
export type AbreCorreo = (hilo?: string, modo?: Modo, msg?: string) => void
const MODO: Record<Modo, { label: string; icon: typeof Reply }> = { responder: { label: 'Responder', icon: Reply }, todos: { label: 'Responder a todos', icon: ReplyAll }, reenviar: { label: 'Reenviar', icon: Forward } }
const PLANTILLAS: { label: string; text: string }[] = [
  { label: 'Proponer una llamada', text: '¿Te va bien una llamada de 15 minutos esta semana? Dime día y hora y te llamo yo.' },
  { label: 'Enviar la propuesta', text: 'Te adjunto la propuesta con lo que hablamos. Si algo no encaja, lo cambiamos.' },
  { label: 'Saber cómo va', text: '¿Cómo va todo desde la última vez? Si os habéis atascado en algo, cuéntamelo y lo vemos.' },
]
const suelto = (s: string) => s.replace(/^(RE|RV): /, '')

/** Fichas de personas y un desplegable para añadir más. */
function Personas({ label, value, options, onChange }: { label: string; value: string[]; options: string[]; onChange: (v: string[]) => void }) {
  const faltan = options.filter((o) => !value.includes(o))
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="w-14 shrink-0 pt-2 text-[13px] text-muted-foreground">{label}</span>
      <div className="flex min-h-10 min-w-0 flex-1 flex-wrap items-center gap-1.5 rounded-lg border border-input px-2 py-1">
        {value.map((v) => <span key={v} className="inline-flex items-center gap-1 rounded-md bg-primary-soft py-0.5 pr-1 pl-2 text-[13px] text-primary">{v}<button type="button" aria-label={`Quitar a ${v}`} onClick={() => onChange(value.filter((x) => x !== v))} className="rounded p-0.5 hover:bg-card"><X size={12} /></button></span>)}
        {faltan.length > 0 && <select aria-label={`Añadir en ${label}`} value="" onChange={(e) => e.target.value && onChange([...value, e.target.value])} className="h-7 min-w-24 flex-1 bg-transparent text-[13px] text-muted-foreground max-lg:h-9"><option value="">Añadir…</option>{faltan.map((o) => <option key={o}>{o}</option>)}</select>}
      </div>
    </div>
  )
}

interface Inicio { to: string[]; cc: string[]; subject: string; body: string; cita?: string; thread?: string; files?: string[] }
function Redactar({ org, inicio, titulo, borrador, onSent, onCancel }: { org: Org; inicio: Inicio; titulo?: { icon: typeof Reply; text: string }; /** Texto del asistente. */ borrador?: string; onSent: (thread: string) => void; onCancel: () => void }) {
  const { ds, me, actions } = useHub()
  const ver = useDocumento()
  const [to, setTo] = useState(inicio.to), [cc, setCc] = useState(inicio.cc), [subject, setSubject] = useState(inicio.subject), [body, setBody] = useState(inicio.body), [files, setFiles] = useState(inicio.files ?? []), [cita, setCita] = useState(false), [adjuntar, setAdjuntar] = useState(false)
  const caja = useRef<HTMLDivElement>(null), texto = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { caja.current?.scrollIntoView({ block: 'nearest' }); const t = texto.current; if (t && inicio.to.length) { t.focus({ preventScroll: true }); const i = t.value.indexOf('\n\n') + 2; t.setSelectionRange(i, i) } }, [])
  const gente = [...peopleOf(ds, org).map((p) => p.name), ...team(ds).filter((p) => p.id !== me.id).map((p) => p.name)], docs = docsOf(ds, org)
  const falta = !to.length ? 'Falta para quién es' : !subject.trim() ? 'Falta el asunto' : !body.trim() ? 'Falta el texto' : ''
  const send = () => {
    const at = new Date().toISOString(), id = `correo-${at}`
    const fuera = [...to, ...cc].some((n) => peopleOf(ds, org).some((p) => p.name === n))
    // Reenviarlo solo a alguien del equipo no cuenta como hablar con el cliente.
    actions.updateRecord('org', org.id, { ...(fuera ? { lastContact: at } : {}), sentMails: [...mailsOf(org), { id, at, byId: me.id, to: to.join(', '), cc: cc.join(', '), subject: subject.trim(), body, thread: inicio.thread, files }] }, 'Correo enviado (simulado)')
    onSent(inicio.thread ?? id)
  }
  const ofertas = useTrafico().offers.filter((o) => o.on)
  const plantilla = (t: string) => setBody(`Hola${to[0] ? `, ${firstName(to[0])}` : ''}:\n\n${t}\n\nUn saludo,\n${me.name}`)
  return (
    <div ref={caja} data-redactar className={cn('grid grid-cols-1 gap-2.5', titulo && 'rounded-xl border border-primary/40 bg-card p-4')}>
      {titulo && <p className="flex items-center gap-2 text-[13px] text-muted-foreground"><titulo.icon size={15} className="text-primary" aria-hidden />{titulo.text}</p>}
      <Personas label="Para" value={to} options={gente.filter((g) => !cc.includes(g))} onChange={setTo} />
      <Personas label="CC" value={cc} options={gente.filter((g) => !to.includes(g))} onChange={setCc} />
      <label className="flex items-center gap-3"><span className="w-14 shrink-0 text-[13px] text-muted-foreground">Asunto</span><Input value={subject} onChange={(e) => setSubject(e.target.value)} className="max-lg:text-base" /></label>
      <Textarea ref={texto} aria-label="Texto del correo" rows={titulo ? 8 : 11} value={body} onChange={(e) => setBody(e.target.value)} className="leading-relaxed max-lg:text-base" />
      <div className="flex flex-wrap items-center gap-1.5">
        {borrador && <Button variant="outline" size="sm" onClick={() => setBody(borrador)}><Sparkles size={14} aria-hidden />Borrador {IA.del}</Button>}
        <select aria-label="Plantilla" value="" onChange={(e) => e.target.value && plantilla(e.target.value)} className="h-8 rounded-lg border border-input bg-card px-2 text-[13px] font-medium max-lg:h-10"><option value="">Plantillas</option>{PLANTILLAS.map((p) => <option key={p.label} value={p.text}>{p.label}</option>)}<optgroup label="Presentar una oferta">{ofertas.map((o) => <option key={o.id} value={`${o.email.text}${o.includes.some((x) => x.trim()) ? `\n\nIncluye:\n${o.includes.filter((x) => x.trim()).map((x) => `· ${x}`).join('\n')}` : ''}`}>{o.label}</option>)}</optgroup></select>
        {docs.length > 0 && <Button variant="outline" size="sm" aria-expanded={adjuntar} onClick={() => setAdjuntar(!adjuntar)}><Paperclip size={14} aria-hidden />Adjuntar{files.length > 0 && ` (${files.length})`}</Button>}
        {inicio.cita && <Button variant="ghost" size="sm" aria-expanded={cita} onClick={() => setCita(!cita)}><ChevronRight size={14} className={cn('transition-transform', cita && 'rotate-90')} aria-hidden />Texto citado</Button>}
      </div>
      {adjuntar && <ul className="grid gap-0.5 rounded-lg border p-2 text-sm">{docs.map((d) => <li key={d.id} className="flex items-center gap-2"><label className="flex min-h-8 min-w-0 flex-1 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-4 accent-primary" checked={files.includes(d.title)} onChange={() => setFiles(files.includes(d.title) ? files.filter((f) => f !== d.title) : [...files, d.title])} /><span className="truncate">{d.title}</span></label><button type="button" onClick={() => ver({ ...d, orgId: org.id })} className="text-[13px] font-medium text-primary hover:underline">Ver</button></li>)}</ul>}
      {!adjuntar && files.length > 0 && <Adjuntos org={org} files={files} />}
      {cita && <p className="border-l-2 pl-3 text-[13px] whitespace-pre-wrap text-muted-foreground">{inicio.cita}</p>}
      <div className="flex flex-wrap items-center gap-2 pt-1"><Button disabled={!!falta} onClick={send}><Send size={15} aria-hidden />Enviar</Button><Button variant="ghost" onClick={onCancel}>Descartar</Button>{falta && <span className="text-[13px] text-muted-foreground">{falta}</span>}<Badge tone="warn" className="ml-auto">Envío simulado</Badge></div>
    </div>
  )
}

function Adjuntos({ org, files }: { org: Org; files: string[] }) {
  const { ds } = useHub()
  const ver = useDocumento()
  if (!files.length) return null
  return <div className="flex flex-wrap gap-1.5">{files.map((f) => { const d = docsOf(ds, org).find((x) => x.title === f); return <button key={f} type="button" disabled={!d} onClick={() => d && ver({ ...d, orgId: org.id })} className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-lg border bg-card px-2.5 text-[13px] hover:border-ring"><FileText size={14} className="shrink-0 text-primary" aria-hidden /><span className="truncate">{f}</span></button> })}</div>
}

function Mensaje({ m, org, open, onToggle, onModo }: { m: Correo; org: Org; open: boolean; onToggle: () => void; onModo: (k: Modo) => void }) {
  const { me } = useHub()
  const yo = (n: string) => (n === me.name ? 'mí' : n), quien = m.from === me.name ? 'Yo' : m.from
  const lado = m.byId ? 'border-l-primary' : 'border-l-signal'
  if (!open) return <li className="min-w-0"><button type="button" aria-expanded={false} onClick={onToggle} className={cn('flex w-full items-center gap-3 rounded-xl border border-l-4 bg-card px-4 py-2.5 text-left text-sm hover:border-y-ring hover:border-r-ring', lado)}><span className="shrink-0 font-medium">{quien}</span><span className="tnum shrink-0 text-[13px] text-muted-foreground">{fmtWhen(m.at)}</span><span className="min-w-0 flex-1 truncate text-soft">{m.body.split('\n\n').slice(1, 2).join(' ')}</span></button></li>
  return (
    <li data-correo={m.byId ? 'enviado' : 'recibido'} className={cn('rounded-xl border border-l-4 bg-card px-4 py-3.5', lado)}>
      <button type="button" aria-expanded onClick={onToggle} className="flex w-full items-start gap-3 text-left">
        <Inicial name={m.from} />
        <span className="min-w-0 flex-1 text-sm"><span className="flex flex-wrap items-center gap-x-2 font-medium">{quien}<Badge tone={m.byId ? 'primary' : 'info'}>{m.byId ? 'Enviado' : 'Recibido'}</Badge></span><span className="block text-[13px] text-muted-foreground">Para: {m.to.map(yo).join(', ')}{m.cc.length > 0 && ` · CC: ${m.cc.map(yo).join(', ')}`}</span></span>
        <time dateTime={m.at} className="tnum shrink-0 text-[13px] text-muted-foreground">{fmtWhen(m.at)}</time>
      </button>
      <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-wrap">{m.body}</p>
      {m.files.length > 0 && <div className="mt-3"><Adjuntos org={org} files={m.files} /></div>}
      <div className="mt-3.5 flex flex-wrap gap-2">{(Object.keys(MODO) as Modo[]).map((k) => { const I = MODO[k].icon; return <Button key={k} variant="outline" size="sm" onClick={() => onModo(k)}><I size={14} aria-hidden />{MODO[k].label}</Button> })}</div>
    </li>
  )
}

/** La conversación entera: se despliega cada mensaje y se contesta debajo. Sin `hilo`, un correo nuevo. */
export function CorreoVentana({ org, hilo, modo, msg, contract, asistente, onClose }: { org: Org; hilo?: string; modo?: Modo; msg?: string; contract?: Contract; /** Empieza con el borrador del asistente. */ asistente?: boolean; onClose: () => void }) {
  const { ds, me } = useHub()
  const [id, setId] = useState(hilo)
  const h = hilosDe(ds, org).find((x) => x.id === id), ultimo = h?.msgs.at(-1)
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({})
  const [r, setR] = useState<{ m: Correo; modo: Modo } | null>(() => { const m = h?.msgs.find((x) => x.id === msg) ?? ultimo; return modo && m ? { m, modo } : null })
  const [draft] = useState(() => mailDraft(ds, org, me.name, contract))
  if (!h) {
    const saludo = `Hola, ${firstName(draft.to)}:\n\n\n\nUn saludo,\n${me.name}`
    return (
      <Ventana icon={<Mail size={17} aria-hidden />} title="Correo nuevo" sub={asistente ? `Para ${org.name}. Lo ha preparado ${IA.el} con su ficha.` : `Para ${org.name}`} onClose={onClose}>
        <div className="min-h-0 overflow-y-auto p-5"><Redactar org={org} borrador={draft.body} inicio={{ to: [draft.to], cc: [], subject: asistente ? (contract ? `Tu contrato: ${contract.title}` : '¿Cómo va todo?') : '', body: asistente ? draft.body : saludo }} onSent={onClose} onCancel={onClose} /></div>
      </Ventana>
    )
  }
  const inicio = ({ m, modo }: { m: Correo; modo: Modo }): Inicio => {
    const otros = (l: string[]) => [...new Set(l)].filter((n) => n && n !== me.name)
    const to = modo === 'reenviar' ? [] : m.from === me.name ? otros(m.to) : [m.from], cita = `${m.from}, ${fmtWhen(m.at)}:\n\n${m.body}`
    return { to, cc: modo === 'todos' ? otros([...m.to, ...m.cc]).filter((n) => !to.includes(n)) : [], subject: `${modo === 'reenviar' ? 'RV' : 'RE'}: ${suelto(h.subject)}`, thread: h.id, cita, files: modo === 'reenviar' ? m.files : [], body: modo === 'reenviar' ? `Hola:\n\nTe reenvío el correo de ${m.from} sobre «${suelto(h.subject)}».\n\nUn saludo,\n${me.name}\n\n--- Mensaje reenviado ---\n${cita}` : `Hola, ${firstName(to[0] ?? org.name)}:\n\n\n\nUn saludo,\n${me.name}` }
  }
  const gente = [...new Set(h.msgs.flatMap((m) => [m.from, ...m.to, ...m.cc]))].map((n) => (n === me.name ? 'yo' : n))
  return (
    <Ventana icon={<Mail size={17} aria-hidden />} title={h.subject} sub={<span className="flex flex-wrap items-center gap-x-2 gap-y-1"><span>{plural(h.msgs.length, 'mensaje')} · {gente.join(', ')}</span><Badge tone="warn">Simulado: no se envía nada</Badge></span>} onClose={onClose}>
      <div className="min-h-0 flex-1 overflow-y-auto bg-background p-4">
        {r && <div className="mb-3"><Redactar key={r.m.id + r.modo} org={org} inicio={inicio(r)} titulo={{ icon: MODO[r.modo].icon, text: `${MODO[r.modo].label}, al mensaje de ${r.m.from} (${fmtWhen(r.m.at)})` }} onSent={(t) => { setR(null); setId(t) }} onCancel={() => setR(null)} /></div>}
        <ol className="grid grid-cols-1 gap-2.5">{[...h.msgs].reverse().map((m) => <Mensaje key={m.id} m={m} org={org} open={abiertos[m.id] ?? m.id === ultimo?.id} onToggle={() => setAbiertos((a) => ({ ...a, [m.id]: !(a[m.id] ?? m.id === ultimo?.id) }))} onModo={(modo) => setR({ m, modo })} />)}</ol>
      </div>
    </Ventana>
  )
}

const Respuestas = ({ onModo, className }: { onModo: (k: Modo) => void; className?: string }) => <div className={cn('flex flex-wrap gap-1.5', className)}>{(Object.keys(MODO) as Modo[]).map((k) => { const I = MODO[k].icon; return <Button key={k} variant="outline" size="sm" onClick={() => onModo(k)}><I size={14} aria-hidden />{MODO[k].label}</Button> })}</div>

/** Los correos por conversación. Plegada, una tarjeta con las respuestas al último a mano; abierta, sin recuadro y con el más reciente arriba. */
export function Conversaciones({ org, onOpen, onNew }: { org: Org; onOpen: AbreCorreo; onNew: () => void }) {
  const { ds, me } = useHub()
  const hilos: Hilo[] = hilosDe(ds, org)
  const [abiertas, setAbiertas] = useState<string[]>([])
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-soft">{plural(hilos.length, 'conversación', 'conversaciones')}, {plural(hilos.reduce((n, h) => n + h.msgs.length, 0), 'correo')}</p><Button variant="outline" size="sm" onClick={onNew}><Plus size={14} aria-hidden />Correo nuevo</Button></div>
      {!hilos.length && <EmptyState title="Sin correos todavía" />}
      <ul className="grid grid-cols-1 gap-2">
        {hilos.map((h) => { const m = h.msgs.at(-1)!, on = abiertas.includes(h.id); return (
          <li key={h.id} data-abierta={on} className={cn('min-w-0', on ? 'py-2' : 'rounded-xl border hover:border-ring')}>
            <button type="button" data-hilo={h.id} aria-expanded={on} onClick={() => setAbiertas(on ? abiertas.filter((x) => x !== h.id) : [...abiertas, h.id])} className={cn('flex w-full items-start gap-3 text-left', on ? 'border-b pb-2.5' : 'px-4 pt-3 pb-2')}>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2 text-sm"><span className={cn('min-w-0 font-medium', !on && 'truncate')}>{h.subject}</span>{h.msgs.length > 1 && <span className="tnum shrink-0 rounded-full bg-muted px-1.5 text-xs text-soft">{h.msgs.length}</span>}{!on && <time dateTime={h.at} className="tnum ml-auto shrink-0 text-[13px] text-muted-foreground">{fmtWhen(h.at)}</time>}</span>
                {!on && <span className="mt-0.5 block truncate text-[13px] text-soft"><span className="font-medium">{m.from === me.name ? 'Yo' : firstName(m.from)}:</span> {m.body.split('\n\n').slice(1, 2).join(' ')}</span>}
              </span>
              <ChevronDown size={16} aria-hidden className={cn('mt-0.5 shrink-0 text-muted-foreground transition-transform', on && 'rotate-180')} />
            </button>
            {!on ? <Respuestas onModo={(modo) => onOpen(h.id, modo)} className="px-4 pb-3" /> : <ol aria-label="Mensajes, del más reciente al más antiguo" className="mt-3.5 grid grid-cols-1 gap-4">{[...h.msgs].reverse().map((x) => <EnFicha key={x.id} m={x} org={org} ultimo={x === m} onModo={(modo) => onOpen(h.id, modo, x.id)} onVentana={() => onOpen(h.id)} />)}</ol>}
          </li>
        ) })}
      </ul>
    </>
  )
}
/** Un correo dentro de la ficha: una línea a la izquierda dice de quién es. El último sale entero; los demás, al pulsarlos. */
function EnFicha({ m, org, ultimo, onModo, onVentana }: { m: Correo; org: Org; ultimo: boolean; onModo: (k: Modo) => void; onVentana: () => void }) {
  const { me } = useHub()
  const [todo, setTodo] = useState(ultimo)
  return (
    <li data-msg className={cn('min-w-0 border-l-3 pl-3.5', m.byId ? 'border-l-primary' : 'border-l-signal')}>
      <p className="flex flex-wrap items-center gap-x-2 text-sm"><span className="font-medium">{m.from === me.name ? 'Yo' : m.from}</span><Badge tone={m.byId ? 'primary' : 'info'}>{m.byId ? 'Enviado' : 'Recibido'}</Badge><time dateTime={m.at} className="tnum text-[13px] text-muted-foreground">{fmtWhen(m.at)}</time></p>
      {todo ? <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-wrap">{m.body}</p> : <button type="button" onClick={() => setTodo(true)} title="Ver entero" className="mt-1 line-clamp-2 text-left text-sm text-soft hover:text-foreground">{m.body.split('\n\n').slice(1).join(' ')}</button>}
      {m.files.length > 0 && <div className="mt-2"><Adjuntos org={org} files={m.files} /></div>}
      <div className="mt-2 flex items-start gap-1.5"><Respuestas onModo={onModo} className="flex-1" /><Button variant="ghost" size="icon" className="size-8" aria-label="Ver en ventana" title="Ver en ventana" onClick={onVentana}><Maximize2 size={14} aria-hidden /></Button></div>
    </li>
  )
}
