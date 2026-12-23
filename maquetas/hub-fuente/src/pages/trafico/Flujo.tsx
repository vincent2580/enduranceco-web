import { BookOpen, CirclePause, Flag, Mail, Megaphone, Phone, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, Input, Switch } from '@/components/ui'
import { EXITS, exitsOf, type FlowNode, type MailId, type NodeId, nodeOf, NODES, nodeText, SUBJECTS } from '@/data/flujo'
import { type Interest, INTERESTS, SERIES, sumRows } from '@/data/trafico'
import { plural } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Trafico } from '@/state/trafico'
import { fmtPct, type View } from './util'

const KEYS = Object.keys(INTERESTS) as Interest[]
const ICON: Record<NodeId, typeof Mail> = { contenido: Megaphone, ebook: BookOpen, correo1: Mail, reenvio: Mail, oferta: Mail, llamar: Phone, solo: Flag, fin: Flag }
const LINK: Partial<Record<NodeId, { view: View; label: string }>> = { contenido: { view: 'contenido', label: 'Ver las piezas' }, ebook: { view: 'ebook', label: 'Ver la página del ebook' }, llamar: { view: 'contactos', label: 'Ver los contactos' }, fin: { view: 'contactos', label: 'Ver los contactos' }, solo: { view: 'contactos', label: 'Ver los contactos' } }

// Lienzo: seis columnas y dos filas, en porcentaje para llenar el ancho.
const COL = 100 / 6, W = 13, Y = [27, 76]
const left = (n: FlowNode) => n.col * COL + (COL - W) / 2
const wire = (a: FlowNode, b: FlowNode) => {
  const x1 = left(a) + W, x2 = left(b), m = a.row === b.row ? (x1 + x2) / 2 : x2 - 1.8
  return `M${x1} ${Y[a.row]}C${m} ${Y[a.row]} ${m} ${Y[b.row]} ${x2} ${Y[b.row]}`
}

/** Cifras del mes, repartidas por interés. Todas salen de las mismas descargas que enseña el Panel. */
function useCounts(t: Trafico, interest: Interest) {
  const month = sumRows(SERIES.slice(-30), 'todas')
  const part = (v: number) => { const b = Math.round(v * 0.3), c = Math.round(v * 0.25); return interest === 'tiempo' ? b : interest === 'equipo' ? c : v - b - c }
  const mine = t.added.filter((l) => l.interest === interest)
  const leads = part(month.leads) + mine.length, sent = part(month.consent) + mine.filter((l) => l.consent).length
  const opened = Math.round(sent * 0.6), again = sent - opened, answered = Math.round(sent * 0.15)
  return { leads, sent, opened, again, againOpened: Math.round(again * 0.3), offerOpened: Math.round(sent * 0.5), answered }
}

export function Flujo({ t, go }: { t: Trafico; go: (v: View) => void }) {
  const [interest, setInterest] = useState<Interest>('vender')
  const [sel, setSel] = useState<NodeId>('correo1')
  /** Recorrido de prueba: los pasos por los que ya ha pasado. */
  const [path, setPath] = useState<NodeId[]>([])
  const c = useCounts(t, interest)
  const off = (id: NodeId) => !t.auto.correos || t.paused.includes(id)
  const at = path.at(-1)
  const exits = at ? exitsOf(at, off) : []
  const canvas = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = canvas.current!
    if (at) el.scrollTo({ left: ((nodeOf(at).col + 0.5) / 6) * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' })
  }, [at])
  const step = (id: NodeId) => { setPath((p) => [...p, id]); setSel(id) }

  const count: Record<NodeId, string> = {
    contenido: plural(t.pieces.filter((p) => p.status === 'publicada').length, 'pieza publicada', 'piezas publicadas'), ebook: plural(c.leads, 'descarga'), solo: plural(c.leads - c.sent, 'contacto'),
    correo1: `${c.sent} enviados`, reenvio: `${c.again} enviados`, oferta: `${c.sent} enviados`, llamar: plural(c.answered, 'contacto'), fin: plural(c.sent - c.answered, 'contacto'),
  }
  const node = nodeOf(sel), info = nodeText(sel, interest), key = `${interest}:${sel}`
  const opens: Record<MailId, string> = { correo1: fmtPct(c.opened, c.sent), reenvio: fmtPct(c.againOpened, c.again), oferta: fmtPct(c.offerOpened, c.sent) }
  const link = LINK[sel]

  return (
    <div className="grid grid-cols-1 gap-5">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b px-5 py-3.5">
          <div role="group" aria-label="Qué quiere mejorar" className="flex flex-wrap gap-1.5">
            {KEYS.map((k) => <button key={k} type="button" aria-pressed={interest === k} onClick={() => { setInterest(k); setPath([]) }} className={cn('rounded-full border px-3.5 py-1.5 text-sm', interest === k ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-input text-soft hover:bg-muted')}>{INTERESTS[k].label}</button>)}
          </div>
          <span className="ml-auto flex items-center gap-2.5 text-sm font-medium max-sm:ml-0"><Switch checked={t.auto.correos} onCheckedChange={(v: boolean) => t.setAuto('correos', v)} aria-label="Correos automáticos" />Correos automáticos</span>
        </div>
        <div ref={canvas} className="overflow-x-auto bg-muted/50" tabIndex={0} role="group" aria-label="Pasos del flujo">
          <div className="relative h-[19rem] min-w-[62rem] bg-[radial-gradient(var(--border)_1.2px,transparent_1.2px)] [background-size:20px_20px]">
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
              {NODES.flatMap((n) => EXITS[n.id].map((e) => {
                const i = path.indexOf(n.id), on = i >= 0 && path[i + 1] === e.to
                return <path key={n.id + e.to} d={wire(n, nodeOf(e.to))} fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="round" stroke={on ? 'var(--primary)' : 'var(--input)'} strokeWidth={on ? 3 : 2} />
              }))}
            </svg>
            {NODES.map((n) => {
              const I = ICON[n.id], paused = n.mail && off(n.id), passed = path.includes(n.id)
              return (
                <button key={n.id} type="button" aria-pressed={sel === n.id} onClick={() => setSel(n.id)} style={{ left: `${left(n)}%`, width: `${W}%`, top: `${Y[n.row]}%` }}
                  className={cn('absolute -translate-y-1/2 rounded-xl border bg-card p-3 text-left shadow-card transition-colors hover:border-ring', sel === n.id && 'border-primary ring-1 ring-primary', at === n.id && 'bg-primary text-primary-foreground hover:border-primary', at !== n.id && passed && 'bg-primary-soft', paused && at !== n.id && 'border-dashed')}>
                  <span className={cn('flex items-center gap-1.5 text-xs', at === n.id ? 'text-primary-foreground' : 'text-muted-foreground')}>{paused ? <CirclePause size={13} className="shrink-0" aria-hidden /> : <I size={13} className="shrink-0" aria-hidden />}<span className="truncate">{n.if ?? n.when}</span></span>
                  <span className="mt-1 block text-sm leading-snug font-medium">{nodeText(n.id, interest).title}</span>
                  <span className={cn('tnum mt-1 block truncate text-xs', at === n.id ? 'text-primary-foreground' : 'text-muted-foreground')}>{paused ? 'En pausa' : count[n.id]}</span>
                </button>
              )
            })}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-base">{info.title}</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">{node.when}{node.if && ` · ${node.if.toLowerCase()}`}</p>
            </div>
            {node.mail && <Switch checked={!t.paused.includes(sel)} disabled={!t.auto.correos} onCheckedChange={() => t.togglePause(sel, info.title)} aria-label={`Enviar «${info.title}»`} />}
          </div>
          {node.mail ? (
            <>
              <label className="mt-4 block text-sm font-medium">Asunto<Input value={t.subjects[key] ?? SUBJECTS[interest][sel as MailId]} onChange={(e) => t.setSubject(key, e.target.value)} className="mt-1 font-normal" /></label>
              <p className="mt-3 text-sm text-soft">{info.text}</p>
              <p className="tnum mt-3 border-t pt-3 text-[13px] text-muted-foreground">{off(sel) ? 'En pausa: no sale. El contacto pasa al paso siguiente.' : `${count[sel]} en 30 días · ${opens[sel as MailId]} abiertos${sel === 'oferta' ? ` · ${fmtPct(c.answered, c.sent)} contestan` : ''}`}</p>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm text-soft">{info.text}</p>
              <p className="tnum mt-3 border-t pt-3 text-[13px] text-muted-foreground">{count[sel]}{sel !== 'contenido' && ' en 30 días'}</p>
              {link && <Button variant="outline" size="sm" className="mt-3" onClick={() => go(link.view)}>{link.label}</Button>}
            </>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <h2 className="flex-1 text-base">Probar el recorrido</h2>
            {path.length > 0 && <Button variant="ghost" size="sm" onClick={() => setPath([])}><RotateCcw size={14} aria-hidden />Empezar de nuevo</Button>}
          </div>
          {!at ? (
            <>
              <p className="mt-1 text-sm text-soft">Haz de contacto y decide en cada paso. Verás qué recibe y cuándo.</p>
              <Button className="mt-4" onClick={() => step('contenido')}><Play size={15} aria-hidden />Empezar</Button>
            </>
          ) : (
            <div aria-live="polite">
              <ol className="mt-3 grid gap-2 text-sm">
                {path.map((id) => (
                  <li key={id} className="flex gap-3">
                    <span className="w-28 shrink-0 text-muted-foreground">{nodeOf(id).when}</span>
                    <span className={cn('min-w-0', id === at && 'font-medium')}>{nodeText(id, interest).title}{nodeOf(id).mail && off(id) && <span className="font-normal text-warn"> (en pausa, no sale)</span>}</span>
                  </li>
                ))}
              </ol>
              {exits.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">{exits.map((e, i) => <Button key={e.to} size="sm" variant={i ? 'outline' : 'default'} onClick={() => step(e.to)}>{e.label}</Button>)}</div>
              ) : <p className="mt-4 border-t pt-4 text-sm text-soft">{nodeText(at, interest).text}</p>}
            </div>
          )}
        </Card>
      </div>
      <p className="text-[13px] text-muted-foreground">Cifras inventadas. No se envía ningún correo.</p>
    </div>
  )
}
