import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Embudo } from '@/components/graficas'
import { BarraTablero, type Col, ListaTablero, useTablero } from '@/components/tablero'
import { Card, CardHeader, Switch } from '@/components/ui'
import { organico, pagado } from '@/data/captacion'
import { type CifrasCorreo, claveCorreo, correosDe, type Paso } from '@/data/flujo'
import { type Interest, INTERESTS } from '@/data/trafico'
import { cn } from '@/lib/utils'
import { useTrafico } from '@/state/trafico'
import { Cifra } from '../facturacion/piezas'
import { Cabecera, Cambio, type Dias, entre, Periodo } from './piezas'
import { fmtNum, fmtPct } from './util'

interface Fila { key: string; form: string; formName: string; interest: Interest; paso: Paso; c: CifrasCorreo; orden: number }
const junta = (rows: CifrasCorreo[]) => rows.reduce((a, b) => ({ sent: a.sent + b.sent, opened: a.opened + b.opened, clicks: a.clicks + b.clicks, answered: a.answered + b.answered }), { sent: 0, opened: 0, clicks: 0, answered: 0 })

/** Los correos automáticos, agrupados por el formulario que los pone en marcha. */
export function Email() {
  const t = useTrafico()
  const [dias, setDias] = useState<Dias>('30')
  const [form, setForm] = useState('todos')
  const n = Number(dias)
  const filasDe = (antes: number, ritmo: number): Fila[] => t.forms.flatMap((f) => {
    const tramo = { dias: n, antes }, total = organico(tramo, f.id).leads + pagado(tramo, f.id).leads + (antes ? 0 : t.added.filter((l) => (l.form ?? 'ebook') === f.id).length)
    return correosDe(f.flow, total, ritmo).map(({ interest, paso, c }, i) => ({ key: claveCorreo(f.id, f.flow, interest, paso.id), form: f.id, formName: f.name, interest, paso, c, orden: i }))
  })
  const uno = (r: Fila) => form === 'todos' || r.form === form
  const todas = filasDe(0, 1), filas = todas.filter(uno), a = junta(filas.map((r) => r.c)), b = junta(filasDe(n, 0.94).filter(uno).map((r) => r.c))
  const nombre = (r: Fila) => `${r.formName}${r.form === 'ebook' ? `, ${INTERESTS[r.interest].label.toLowerCase()}` : ''}`
  const cols: Col<Fila>[] = [
    { id: 'correo', label: 'Correo', tipo: 'texto', valor: (r) => t.subjects[r.key] ?? r.paso.subject!, ver: (r) => <Link to={`/trafico/contenido?vista=flujo&formulario=${r.form}&interes=${r.interest}&paso=${r.paso.id}`} className="font-medium hover:text-primary hover:underline">{t.subjects[r.key] ?? r.paso.subject}</Link> },
    { id: 'formulario', label: 'Campaña', tipo: 'lista', valor: nombre },
    { id: 'cuando', label: 'Cuándo sale', tipo: 'lista', valor: (r) => r.paso.when },
    { id: 'enviados', label: 'Enviados', tipo: 'num', valor: (r) => r.c.sent, suma: fmtNum },
    { id: 'abren', label: 'Abren', tipo: 'num', unidad: '%', valor: (r) => Math.round((entre(r.c.opened, r.c.sent) ?? 0) * 100), ver: (r) => fmtPct(r.c.opened, r.c.sent) },
    { id: 'clics', label: 'Hacen clic', tipo: 'num', unidad: '%', valor: (r) => Math.round((entre(r.c.clicks, r.c.sent) ?? 0) * 100), ver: (r) => fmtPct(r.c.clicks, r.c.sent) },
    { id: 'contestan', label: 'Contestan', tipo: 'num', unidad: '%', valor: (r) => Math.round((entre(r.c.answered, r.c.sent) ?? 0) * 100), ver: (r) => fmtPct(r.c.answered, r.c.sent) },
    { id: 'activo', label: 'Activo', tipo: 'num', acciones: true, valor: () => null, ver: (r) => <Switch checked={t.auto.correos && !t.paused.includes(r.key)} disabled={!t.auto.correos} onCheckedChange={() => t.togglePause(r.key, r.paso.title)} aria-label={`Enviar «${t.subjects[r.key] ?? r.paso.subject}»`} /> },
  ]
  const tb = useTablero({ id: 'email', filas, cols, soloLista: true })
  return (
    <>
      <Cabecera title="Email" text="Cada formulario pone en marcha su propia campaña de correos. No se envía nada de verdad." actions={<Periodo value={dias} onChange={setDias} />} />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Cifra label="Enviados" value={fmtNum(a.sent)} note={<Cambio dias={dias} now={a.sent} prev={b.sent} />} />
        <Cifra label="Los abren" value={fmtPct(a.opened, a.sent)} note={<Cambio dias={dias} now={entre(a.opened, a.sent)} prev={entre(b.opened, b.sent)} />} />
        <Cifra label="Hacen clic" value={fmtPct(a.clicks, a.sent)} note={<Cambio dias={dias} now={entre(a.clicks, a.sent)} prev={entre(b.clicks, b.sent)} />} />
        <Cifra label="Contestan" value={fmtPct(a.answered, a.sent)} note={<Cambio dias={dias} now={entre(a.answered, a.sent)} prev={entre(b.answered, b.sent)} />} />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Campaña" className="flex min-w-0 flex-1 gap-2 overflow-x-auto p-0.5 [scrollbar-width:none]">
          {[{ id: 'todos', name: 'Todas' }, ...t.forms].map((f) => <button key={f.id} type="button" aria-pressed={form === f.id} onClick={() => setForm(f.id)} className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm', form === f.id ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{f.name}</button>)}
        </div>
        <label className="flex items-center gap-2.5 text-sm font-medium"><Switch checked={t.auto.correos} onCheckedChange={(v: boolean) => t.setAuto('correos', v)} aria-label="Correos automáticos" />Correos automáticos</label>
      </div>
      {a.sent > 0 && <Card className="mb-4"><CardHeader title="De enviado a contestado" text={form === 'todos' ? 'Todas las campañas juntas. Porcentajes sobre lo enviado' : `Campaña: ${t.forms.find((f) => f.id === form)?.name}. Porcentajes sobre lo enviado`} /><div className="max-w-3xl px-5 pb-5"><Embudo delTotal titulo="De enviado a contestado" rows={[{ label: 'Enviados', value: a.sent }, { label: 'Los abren', value: a.opened }, { label: 'Hacen clic', value: a.clicks }, { label: 'Contestan', value: a.answered }]} /></div></Card>}
      <BarraTablero tb={tb} />
      <ListaTablero tb={tb} clave={(r) => r.key} nada="Ningún correo" />
      {form !== 'todos' && <p className="mt-3"><Link to={`/trafico/contenido?vista=flujo&formulario=${form}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">Ver el flujo de {t.forms.find((f) => f.id === form)?.name}<ArrowRight size={14} aria-hidden /></Link></p>}
    </>
  )
}
