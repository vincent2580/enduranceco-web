import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Card, CardHeader } from '@/components/ui'
import { SERIES, sumRows } from '@/data/trafico'
import { plural } from '@/lib/format'
import { useTrafico } from '@/state/trafico'

/** Lo que llega de las redes, en tres cifras. La última es la que pide hacer algo. */
export function Pulso() {
  const t = useTrafico()
  const week = sumRows(SERIES.slice(-7), 'todas')
  const waiting = t.leads.filter((l) => l.status === 'nuevo' && l.consent && !l.manual).length
  const cells = [
    { n: week.leads + t.added.length, label: 'descargas' },
    { n: week.consent + t.added.filter((l) => l.consent).length, label: 'con permiso' },
    { n: waiting, label: 'por atender' },
  ]
  return (
    <Card>
      <CardHeader title="Tráfico" text="Ebook, últimos 7 días" />
      <dl className="grid grid-cols-3 px-5">
        {cells.map((c, i) => (
          <div key={c.label} className="flex flex-col-reverse justify-end">
            <dt className="text-[13px] text-muted-foreground">{c.label}</dt>
            <dd className={`tnum font-heading text-2xl font-semibold tracking-tight ${i === 2 && c.n ? 'text-primary' : ''}`}>{c.n}</dd>
          </div>
        ))}
      </dl>
      <Link to={waiting ? '/trafico/contenido?vista=formularios' : '/trafico'} className="mt-3 flex items-center gap-2 border-t px-5 py-3 text-sm font-medium text-primary -outline-offset-2 hover:underline">
        <span className="flex-1">{waiting ? `Ver ${plural(waiting, 'contacto')} por atender` : 'Abrir Tráfico'}</span>
        <ArrowRight size={15} aria-hidden />
      </Link>
    </Card>
  )
}
