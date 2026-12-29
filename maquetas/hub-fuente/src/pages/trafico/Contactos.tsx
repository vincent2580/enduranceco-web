import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared'
import { Badge, Button, Card, Picker } from '@/components/ui'
import type { Formulario } from '@/data/formularios'
import { INTERESTS, type Lead, netOf } from '@/data/trafico'
import { servicio } from '@/data/servicios'
import type { Tone } from '@/lib/constants'
import { fmtWhen, plural } from '@/lib/format'
import { useHub } from '@/state/hub'
import type { Trafico } from '@/state/trafico'
import { Net } from './util'

const LABEL: Record<Lead['status'], { label: string; tone: Tone }> = {
  nuevo: { label: 'Nuevo', tone: 'primary' },
  seguimiento: { label: 'En seguimiento', tone: 'info' },
  hablando: { label: 'Hablando', tone: 'warn' },
  clientes: { label: 'Es cliente', tone: 'ok' },
  perdido: { label: 'Perdido', tone: 'neutral' },
}
type Filter = 'todos' | 'permiso' | 'sin'

/** Quién ha rellenado un formulario. */
export function Contactos({ t, form }: { t: Trafico; form: Formulario }) {
  const [filter, setFilter] = useState<Filter>('todos')
  const { modules } = useHub()
  const all = t.leads.filter((l) => !l.manual && (l.form ?? 'ebook') === form.id)
  const list = all.filter((l) => filter === 'todos' || l.consent === (filter === 'permiso'))
  const action = (l: Lead) => {
    if (modules.leads) return <Button asChild size="sm" variant="outline"><Link to={`/leads/${l.id}`}>Abrir ficha</Link></Button>
    if (l.status === 'clientes' || l.status === 'perdido') return null
    if (!l.consent) return <span className="text-[13px] text-muted-foreground">No quiere ofertas</span>
    if (l.status === 'hablando') return <Button size="sm" onClick={() => t.setLead(l.id, 'clientes', { text: 'Pasado a Clientes (simulado)', detail: `${l.name}, por ${INTERESTS[l.interest].offer}` })}>Pasar a Clientes</Button>
    if (l.status === 'seguimiento') return <Button size="sm" variant="outline" onClick={() => t.setLead(l.id, 'hablando', { text: 'Marcado: ha contestado', detail: l.name })}>Ha contestado</Button>
    return <Button size="sm" variant="outline" onClick={() => t.setLead(l.id, 'seguimiento', { text: 'Seguimiento en marcha (simulado)', detail: `${l.name}: ${INTERESTS[l.interest].steps[0].title}` })}>Empezar seguimiento</Button>
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {all.length > 0 && <p className="text-sm text-soft">Los últimos {plural(all.length, 'contacto')}. {all.filter((l) => l.consent).length} han dado permiso para recibir ofertas.</p>}
        {all.length > 0 && <Picker label="Permiso" value={filter} onChange={setFilter} align="end" options={[{ value: 'todos', label: 'Todos' }, { value: 'permiso', label: 'Con permiso' }, { value: 'sin', label: 'Sin permiso' }]} />}
      </div>
      {!list.length && <EmptyState title={all.length ? 'Ningún contacto con este filtro' : 'Aún no lo ha rellenado nadie en la demo'} />}
      {list.length > 0 && <Card className="overflow-hidden">
        <ul className="divide-y">
          {list.map((l) => (
            <li key={l.id} className="grid items-center gap-x-5 gap-y-2.5 px-5 py-3.5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,1fr)_11rem]">
              <div className="min-w-0 text-sm">
                <p className="flex flex-wrap items-center gap-2 font-medium">{l.name}<Badge tone={LABEL[l.status].tone}>{LABEL[l.status].label}</Badge></p>
                <p className="tnum truncate text-[13px] text-muted-foreground">{l.email} · {l.phone}</p>
              </div>
              <div className="min-w-0 text-[13px]">
                <p className="flex items-center gap-2"><Net id={l.net} /><span className="truncate">{t.pieces.find((p) => p.id === l.pieceId)?.title ?? `${l.paid ? 'Anuncio en' : 'Desde'} ${netOf(l.net).name}`}</span></p>
                <p className="mt-0.5 text-muted-foreground">{fmtWhen(l.at)}</p>
              </div>
              <div className="text-[13px]">
                <p>{l.answers?.length ? l.answers.join(' · ') : INTERESTS[l.interest].label}</p>
                <p className="text-muted-foreground">Le interesa: {servicio(l.product)}</p>
              </div>
              <div className="md:text-right">{action(l)}</div>
            </li>
          ))}
        </ul>
      </Card>}
    </>
  )
}
