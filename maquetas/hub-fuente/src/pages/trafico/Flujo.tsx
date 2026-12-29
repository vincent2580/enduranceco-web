import { CirclePause, ClipboardList, Flag, Mail, Megaphone, Phone, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, Input, Switch, Textarea } from '@/components/ui'
import { cifras, claveCorreo, flujoDe, type Paso, respuestasDe, salidasDe } from '@/data/flujo'
import type { Formulario } from '@/data/formularios'
import { type Interest, INTERESTS } from '@/data/trafico'
import { plural } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Trafico } from '@/state/trafico'
import { Eleccion, respuestas } from './Formularios'
import { fmtPct, type View } from './util'

const KEYS = Object.keys(INTERESTS) as Interest[]
const ICON: Record<Paso['kind'], typeof Mail> = { origen: Megaphone, formulario: ClipboardList, correo: Mail, persona: Phone, fin: Flag }

// Lienzo: seis columnas y dos filas, en porcentaje para llenar el ancho.
const COL = 100 / 6, W = 13, Y = [27, 76]
const left = (n: Paso) => n.col * COL + (COL - W) / 2
const wire = (a: Paso, b: Paso) => {
  const x1 = left(a) + W, x2 = left(b), m = a.row === b.row ? (x1 + x2) / 2 : x2 - 1.8
  return `M${x1} ${Y[a.row]}C${m} ${Y[a.row]} ${m} ${Y[b.row]} ${x2} ${Y[b.row]}`
}

/** Qué recibe y quién atiende a quien rellena cada formulario. Los correos se cambian y se pausan uno a uno. */
export function Flujo({ t, form, go, interes, paso }: { t: Trafico; form: Formulario; go: (v: View, form?: string) => void; interes: Interest; paso?: string }) {
  const [interest, setInterest] = useState<Interest>(interes)
  const pasos = flujoDe(form.flow, interest), nodeOf = (id: string) => pasos.find((n) => n.id === id)!
  const [sel, setSel] = useState(pasos.find((n) => n.id === paso)?.id ?? pasos.find((n) => n.kind === 'correo')!.id)
  /** Recorrido de prueba: los pasos por los que ya ha pasado. */
  const [path, setPath] = useState<string[]>([])
  const r = respuestas(t, form.id), total = respuestasDe(form.flow, interest, r.total)
  const clave = (id: string) => claveCorreo(form.id, form.flow, interest, id)
  const off = (id: string) => nodeOf(id).kind === 'correo' && (!t.auto.correos || t.paused.includes(clave(id)))
  const at = path.at(-1)
  const exits = at ? salidasDe(nodeOf(at), off(at)) : []
  const canvas = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = canvas.current!
    if (at) el.scrollTo({ left: ((nodeOf(at).col + 0.5) / 6) * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' })
  }, [at])
  const step = (id: string) => { setPath((p) => [...p, id]); setSel(id) }

  const cuenta = (p: Paso) => (p.kind === 'origen' ? `${r.o} sin pagar, ${r.p} de anuncios` : p.kind === 'formulario' ? plural(total, 'respuesta') : p.kind === 'correo' ? `${cifras(p, total).sent} enviados` : plural(Math.round(total * p.parte), 'persona'))
  const node = nodeOf(sel), key = clave(sel), c = cifras(node, total)
  const ebook = form.flow === 'ebook'

  return (
    <>
    <Eleccion t={t} form={form} onPick={(id) => go('flujo', id)} />
    <div className="grid grid-cols-1 gap-5">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b px-5 py-3.5">
          {!ebook && <h2 className="min-w-0 text-base">Cuando alguien rellena «{form.name}»</h2>}
          {ebook && <div role="group" aria-label="Qué quiere mejorar" className="flex flex-wrap gap-1.5">
            {KEYS.map((k) => <button key={k} type="button" aria-pressed={interest === k} onClick={() => { setInterest(k); setPath([]) }} className={cn('rounded-full border px-3.5 py-1.5 text-sm', interest === k ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{INTERESTS[k].label}</button>)}
          </div>}
          <span className="ml-auto flex items-center gap-2.5 text-sm font-medium max-sm:ml-0"><Switch checked={t.auto.correos} onCheckedChange={(v: boolean) => t.setAuto('correos', v)} aria-label="Correos automáticos" />Correos automáticos</span>
        </div>
        <div ref={canvas} className="overflow-x-auto bg-muted/50" tabIndex={0} role="group" aria-label="Pasos del flujo">
          <div className="relative h-[19rem] min-w-[62rem] bg-[radial-gradient(var(--border)_1.2px,transparent_1.2px)] [background-size:20px_20px]">
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
              {pasos.flatMap((n) => n.exits.map((e) => {
                const i = path.indexOf(n.id), on = i >= 0 && path[i + 1] === e.to
                return <path key={n.id + e.to} d={wire(n, nodeOf(e.to))} fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="round" stroke={on ? 'var(--primary)' : 'var(--input)'} strokeWidth={on ? 3 : 2} />
              }))}
            </svg>
            {pasos.map((n) => {
              const I = ICON[n.kind], paused = off(n.id), passed = path.includes(n.id)
              return (
                <button key={n.id} type="button" aria-pressed={sel === n.id} onClick={() => setSel(n.id)} style={{ left: `${left(n)}%`, width: `${W}%`, top: `${Y[n.row]}%` }}
                  className={cn('absolute -translate-y-1/2 rounded-xl border bg-card p-3 text-left shadow-card transition-colors hover:border-ring', sel === n.id && 'border-primary ring-1 ring-primary', at === n.id && 'bg-primary text-primary-foreground hover:border-primary', at !== n.id && passed && 'bg-primary-soft', paused && at !== n.id && 'border-dashed')}>
                  <span className={cn('flex items-center gap-1.5 text-xs', at === n.id ? 'text-primary-foreground' : 'text-muted-foreground')}>{paused ? <CirclePause size={13} className="shrink-0" aria-hidden /> : <I size={13} className="shrink-0" aria-hidden />}<span className="truncate">{n.if ?? n.when}</span></span>
                  <span className="mt-1 block text-sm leading-snug font-medium">{n.title}</span>
                  <span className={cn('tnum mt-1 block truncate text-xs', at === n.id ? 'text-primary-foreground' : 'text-muted-foreground')}>{paused ? 'En pausa' : cuenta(n)}</span>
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
              <h2 className="text-base">{node.title}</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">{node.when}{node.if && ` · ${node.if.toLowerCase()}`}</p>
            </div>
            {node.kind === 'correo' && <Switch checked={!t.paused.includes(key)} disabled={!t.auto.correos} onCheckedChange={() => t.togglePause(key, node.title)} aria-label={`Enviar «${node.title}»`} />}
          </div>
          {node.kind === 'correo' ? (
            <>
              <label className="mt-4 block text-sm font-medium">Asunto<Input value={t.subjects[key] ?? node.subject} onChange={(e) => t.setSubject(key, e.target.value)} className="mt-1 font-normal" /></label>
              <label className="mt-3 block text-sm font-medium">Qué cuenta<Textarea rows={2} value={t.subjects[`${key}:texto`] ?? node.text} onChange={(e) => t.setSubject(`${key}:texto`, e.target.value)} className="mt-1 font-normal" /></label>
              <p className="tnum mt-3 border-t pt-3 text-[13px] text-muted-foreground">{off(sel) ? 'En pausa: no sale. El contacto pasa al paso siguiente.' : `${c.sent} enviados en 30 días · ${fmtPct(c.opened, c.sent)} abiertos · ${fmtPct(c.answered, c.sent)} contestan`}</p>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm text-soft">{node.text}</p>
              <p className="tnum mt-3 border-t pt-3 text-[13px] text-muted-foreground">{cuenta(node)} en 30 días</p>
              {node.kind === 'formulario' && <Button variant="outline" size="sm" className="mt-3" onClick={() => go('formularios', form.id)}>Ver el formulario</Button>}{node.kind === 'origen' && <Button variant="outline" size="sm" className="mt-3" onClick={() => go('piezas')}>Ver las piezas</Button>}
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
              <Button className="mt-4" onClick={() => step('origen')}><Play size={15} aria-hidden />Empezar</Button>
            </>
          ) : (
            <div aria-live="polite">
              <ol className="mt-3 grid gap-2 text-sm">
                {path.map((id) => (
                  <li key={id} className="flex gap-3">
                    <span className="w-28 shrink-0 text-muted-foreground">{nodeOf(id).when}</span>
                    <span className={cn('min-w-0', id === at && 'font-medium')}>{nodeOf(id).title}{off(id) && <span className="font-normal text-warn"> (en pausa, no sale)</span>}</span>
                  </li>
                ))}
              </ol>
              {exits.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">{exits.map((e, i) => <Button key={e.to} size="sm" variant={i ? 'outline' : 'default'} onClick={() => step(e.to)}>{e.label}</Button>)}</div>
              ) : <p className="mt-4 border-t pt-4 text-sm text-soft">{nodeOf(at).text}</p>}
            </div>
          )}
        </Card>
      </div>
      <p className="text-[13px] text-muted-foreground">Cifras inventadas. No se envía ningún correo.</p>
    </div>
    </>
  )
}
