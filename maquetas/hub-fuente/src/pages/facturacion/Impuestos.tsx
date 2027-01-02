import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Badge, Button, Card } from '@/components/ui'
import { TODAY } from '@/data/build'
import { modelos, plazos, restaTrimestre, suma, trimestreDe } from '@/lib/dinero'
import { daysFromToday, fmtDate, plural } from '@/lib/format'
import { useHub } from '@/state/hub'
import { Cabecera, Cifra, euros } from './piezas'

/** Lo que toca pagar cada trimestre, calculado con las facturas y los gastos. */
export function Impuestos() {
  const { ds, actions } = useHub()
  const filed = ds.filed ?? []
  const [back, setBack] = useState(0)
  const t = restaTrimestre(trimestreDe(TODAY), back)
  const rows = modelos(ds, t, filed)
  const next = plazos(ds, filed)[0]
  const total = suma(rows, (m) => Math.max(0, m.result))
  return (
    <>
      <Cabecera title="Impuestos" text="Calculados con vuestras facturas y gastos. Es una orientación: la cifra final la da la gestoría." />
      <div className="mb-4 inline-flex h-[38px] items-center rounded-lg bg-boton">
        <button type="button" aria-label="Trimestre anterior" disabled={back >= 3} onClick={() => setBack(back + 1)} className="grid size-9 place-items-center rounded-lg text-soft hover:bg-boton-hover disabled:opacity-40"><ChevronLeft size={16} aria-hidden /></button>
        <span aria-live="polite" className="tnum min-w-44 text-center text-sm font-medium">{t.q}.º trimestre {t.year}{back === 0 && ', en curso'}</span>
        <button type="button" aria-label="Trimestre siguiente" disabled={back === 0} onClick={() => setBack(back - 1)} className="grid size-9 place-items-center rounded-lg text-soft hover:bg-boton-hover disabled:opacity-40"><ChevronRight size={16} aria-hidden /></button>
      </div>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Cifra label={back ? 'Pagado en el trimestre' : 'A pagar, con lo que lleváis'} value={euros(total)} note={back ? undefined : 'Cambia con cada factura y cada gasto'} />
        <Cifra label="Próximo plazo" value={next ? fmtDate(next.due) : 'Ninguno'} note={next ? `Modelo ${next.model}, ${next.name}. Quedan ${plural(daysFromToday(next.due), 'día')}` : 'Todo presentado'} tone={next && daysFromToday(next.due) <= 7 ? 'warn' : undefined} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {rows.map((m) => (
          <Card key={m.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="text-base">{m.name}</h2><p className="text-[13px] text-muted-foreground">Modelo {m.model}. {m.about}</p></div>
              <Badge tone={m.filed ? 'ok' : 'neutral'}>{m.filed ? 'Presentado' : 'Pendiente'}</Badge>
            </div>
            <dl className="tnum mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 text-sm">
              {m.lines.map(([l, v]) => <div key={l} className="contents"><dt className="text-soft">{l}</dt><dd className="text-right">{euros(v)}</dd></div>)}
              <div className="col-span-2 flex justify-between gap-4 border-t pt-2 font-semibold"><dt>{m.result < 0 ? 'A vuestro favor' : 'A pagar'}</dt><dd className="text-right">{euros(Math.abs(m.result))}</dd></div>
            </dl>
            <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[13px] text-muted-foreground">
              <span>Hasta el {fmtDate(m.due)}</span>
              {!m.filed && <Button size="sm" variant="outline" onClick={() => actions.apply((o) => ({ filed: [...(o.filed ?? []), m.id] }), { text: `Modelo ${m.model} presentado (simulado)`, detail: `${t.q}.º trimestre de ${t.year}, ${euros(Math.abs(m.result))}` })}><Check size={14} aria-hidden />Presentado</Button>}
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
