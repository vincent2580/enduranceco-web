import { IA } from '@/nombre-asistente'
import { Check, FileCheck, HandHelping } from 'lucide-react'
import { useState } from 'react'
import { Avatar, AvatarStack, OrgLink, ProjectLink } from '@/components/shared'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import type { HelpCategory, HelpRow } from '@/data/types'
import { HELP_CATEGORIES } from '@/lib/constants'
import { capital, fmtSince } from '@/lib/format'
import { personOf, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { directorNames, shortName } from './util'

/** Filas que se ven de entrada en móvil. */
const PHONE = 5

/** Trabajo de dirección que puede hacer otra persona. El equipo se apunta; dirección ve quién se ha apuntado. */
export function Ayudas() {
  const { ds, me, isDirector, actions } = useHub()
  const [cat, setCat] = useState<HelpCategory | 'todas'>('todas')
  const [all, setAll] = useState(false)
  const who = directorNames(ds)
  const shared = ds.directorIds.length > 1
  const rows = ds.help.filter((h) => cat === 'todas' || h.category === cat)
  const free = ds.help.filter((h) => h.teamCan && h.helperIds.length === 0).length
  const others = team(ds).filter((p) => !ds.directorIds.includes(p.id) && p.availability !== 'vacaciones')
  return (
    <Card className="overflow-hidden">
      <CardHeader title="Le podemos ayudar" text={`${isDirector ? `Cosas ${shared ? 'vuestras' : 'tuyas'} que puede hacer otra persona.` : `Cosas de ${who} que puedes hacer tú.`} ${free} sin nadie apuntado.`} />
      {isDirector && (
        <div className="mx-5 mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-muted px-3 py-2.5 text-[13px] text-soft">
          <p className="min-w-0 flex-1 basis-56">El equipo tiene aquí el botón «Yo puedo ayudar». Para probarlo, elige una persona:</p>
          <div className="flex gap-1">
            {others.map((p) => (
              <button key={p.id} type="button" onClick={() => actions.setPerson(p.id)} aria-label={`Ver el tablero como ${p.name}`} className="rounded-full p-1 hover:bg-input"><Avatar person={p} size={30} /></button>
            ))}
          </div>
        </div>
      )}
      <div role="group" aria-label="Filtrar por tipo de ayuda" className="flex flex-wrap gap-1.5 px-5 pb-4">
        {(['todas', ...HELP_CATEGORIES] as const).map((c) => {
          const n = c === 'todas' ? ds.help.length : ds.help.filter((h) => h.category === c).length
          return n > 0 && (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn('h-8 rounded-full border px-3 text-[13px] font-medium', cat === c ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>
              {capital(c)} <span className="tnum font-normal">{n}</span>
            </button>
          )
        })}
      </div>
      <ul className="grid grid-cols-1 lg:grid-cols-2">
        {rows.map((h, i) => <Fila key={h.id} h={h} mine={h.helperIds.includes(me.id)} who={who} className={cn(i >= PHONE && !all && 'max-sm:hidden')} />)}
      </ul>
      {rows.length > PHONE && <div className="border-t px-2 py-2 sm:hidden"><Button variant="ghost" size="sm" className="h-10" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver las ${rows.length}`}</Button></div>}
    </Card>
  )
}

function Fila({ h, mine, who, className }: { h: HelpRow; mine: boolean; who: string; className?: string }) {
  const { ds, isDirector, actions } = useHub()
  const names = h.helperIds.map((id) => shortName(personOf(ds, id)!))
  const helpers = names.length > 0 && <span className="flex items-center gap-1.5 text-[13px] text-soft"><AvatarStack ids={h.helperIds} size={22} />{names.length === 1 ? 'Ayuda' : 'Ayudan'} {names.join(' y ')}</span>
  return (
    <li className={cn('flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t px-5 py-3.5 lg:odd:border-r', mine && 'bg-primary-soft', className)}>
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-medium">{h.title}</p>
        <p className="text-sm text-soft">{h.detail}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
          <Badge>{capital(h.category)}</Badge>
          <span>{fmtSince(h.since)}</span>
          {h.projectId ? <ProjectLink id={h.projectId} /> : <OrgLink id={h.orgId} />}
          {h.prepared && <span className="inline-flex items-center gap-1 text-soft"><FileCheck size={13} className="shrink-0" aria-hidden />Preparado por {IA.el}: {h.prepared.charAt(0).toLowerCase() + h.prepared.slice(1)}</span>}
        </div>
        {!isDirector && helpers && <div className="mt-2">{helpers}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        {!h.teamCan ? (
          <Badge tone="warn">{ds.directorIds.length > 1 ? 'Solo un socio' : isDirector ? 'Solo tú' : `Solo ${who}`}</Badge>
        ) : isDirector ? (
          helpers || <span className="text-[13px] text-muted-foreground">Nadie todavía</span>
        ) : (
          <Button size="sm" variant={mine ? 'default' : 'outline'} aria-pressed={mine} aria-label={`Yo puedo ayudar: ${h.title}`} className="max-sm:h-10" onClick={() => actions.toggleHelp(h.id)}>
            {mine ? <Check size={15} aria-hidden /> : <HandHelping size={15} aria-hidden />}
            {mine ? 'Apuntado' : 'Yo puedo ayudar'}
          </Button>
        )}
      </div>
    </li>
  )
}
