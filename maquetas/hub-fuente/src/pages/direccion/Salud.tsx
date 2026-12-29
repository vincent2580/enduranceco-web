import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { HealthBadge, OrgLink } from '@/components/shared'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import type { Health } from '@/data/types'
import { fmtDay } from '@/lib/format'
import { cn } from '@/lib/utils'
import { projectDecisions, realProjects } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { HEALTH_ORDER } from '../proyecto/util'

/** Semáforo de todos los proyectos, lo peor primero. En móvil, los que van bien se abren con un botón. */
export function Salud() {
  const { ds } = useHub()
  const [all, setAll] = useState(false)
  const rows = realProjects(ds).filter((p) => p.status !== 'terminado').sort((a, b) => HEALTH_ORDER[a.health] - HEALTH_ORDER[b.health])
  const n = (h: Health) => rows.filter((p) => p.health === h).length
  return (
    <Card>
      <CardHeader
        title="Salud de los proyectos"
        text={`${n('rojo')} en riesgo, ${n('ambar')} con atención, ${n('verde')} van bien`}
        action={<Link to="/proyectos" className="flex items-center gap-1 pt-0.5 text-[13px] font-medium text-primary hover:underline">Ver proyectos<ArrowRight size={14} aria-hidden /></Link>}
      />
      <ul className="divide-y border-t">
        {rows.map((p) => (
          <li key={p.id} className={cn('grid grid-cols-1 gap-x-4 gap-y-1 px-5 py-3 sm:grid-cols-[6.25rem_minmax(0,1fr)_10.5rem] sm:items-start', p.health === 'verde' && !all && 'max-sm:hidden')}>
            <div className="pt-px"><HealthBadge health={p.health} /></div>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <Link to={`/proyectos/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                {p.status === 'en_pausa' && <Badge>En pausa</Badge>}
                {projectDecisions(ds, p.id).map((d) => <Badge key={d.id} tone="primary">Espera {d.code}</Badge>)}
              </p>
              <p className="text-sm text-soft">{p.healthNote}</p>
              {p.orgId && <p className="text-[13px]"><OrgLink id={p.orgId} className="text-muted-foreground" /></p>}
            </div>
            <p className="text-[13px] text-muted-foreground">{p.nextMilestone.title}<span className="sm:hidden">, </span><span className="font-medium text-soft sm:block">{fmtDay(p.nextMilestone.date)}</span></p>
          </li>
        ))}
      </ul>
      <div className="border-t px-2 py-2 sm:hidden"><Button variant="ghost" size="sm" className="h-10" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver los ${n('verde')} que van bien`}</Button></div>
    </Card>
  )
}
