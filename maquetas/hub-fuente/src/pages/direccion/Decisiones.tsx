import { IA } from '@/nombre-asistente'
import { Check, ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { EmptyState, OrgLink, PersonChip, ProjectLink } from '@/components/shared'
import { Badge, Button, Card, CardHeader } from '@/components/ui'
import type { Decision } from '@/data/types'
import { fmtSince, fmtWhen, plural } from '@/lib/format'
import { personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { directorNames, shortName } from './util'

/** Lo primero de la Cabina: qué se decide, qué se recomienda y dos botones. */
export function Decisiones() {
  const { ds, isDirector, answered } = useHub()
  const shared = ds.directorIds.length > 1
  const [openId, setOpenId] = useState<string | null>(null)
  const n = ds.decisions.length
  return (
    <Card data-visita="decisiones">
      <CardHeader
        title={isDirector && !shared ? 'Decisiones que esperan de ti' : `Decisiones que esperan a ${directorNames(ds)}`}
        text={n ? `GO acepta lo recomendado y cambia lo que haga falta en el Hub. ${shared ? 'Contesta cualquiera de los dos.' : `${IA.El} avisa a quien preguntó.`}` : undefined}
        action={n > 0 && <Badge tone="primary">{plural(n, 'pendiente')}</Badge>}
      />
      {n === 0 ? (
        <div className="px-5 pb-5"><EmptyState title="Ninguna decisión pendiente" text="Cuando alguien necesite un GO o un NO, aparece aquí con una respuesta recomendada." /></div>
      ) : (
        <ol className="divide-y border-t">
          {ds.decisions.map((d) => <Fila key={d.id} d={d} open={openId === d.id} onToggle={() => setOpenId(openId === d.id ? null : d.id)} />)}
        </ol>
      )}
      {answered.length > 0 && (
        <div className="border-t bg-muted/60 px-5 py-4">
          <h3 className="text-sm">Contestadas</h3>
          <ul className="mt-2 space-y-2.5">
            {answered.map((d) => {
              const go = d.answer === 'go'
              return (
                <li key={d.id} className="flex items-start gap-2.5 text-sm">
                  <Badge tone={go ? 'ok' : 'bad'} className="mt-px w-14 justify-center">{go ? <Check size={12} aria-hidden /> : <X size={12} aria-hidden />}{go ? 'GO' : 'NO'}</Badge>
                  <span className="min-w-0">
                    <span className="font-medium">{d.code}</span> {d.question}
                    <span className="block text-soft"><span className="font-medium text-foreground">Qué cambia:</span> {d.result ?? (go ? d.recommended : d.ifNo)}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-muted-foreground">
                      <span>Contestó {shortName(personOf(ds, d.byId)!)}, {fmtWhen(d.at)}. Avisado: {shortName(personOf(ds, d.askedById)!)}.</span>
                      <ProjectLink id={d.projectId} />
                      <OrgLink id={d.orgId} />
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </Card>
  )
}

function Fila({ d, open, onToggle }: { d: Decision; open: boolean; onToggle: () => void }) {
  const { isDirector, actions } = useHub()
  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 px-5 py-4 sm:grid-cols-[2.25rem_minmax(0,1fr)_auto]">
      <span className="tnum grid h-7 place-items-center rounded-md bg-primary-soft text-[13px] font-semibold text-primary">{d.code}</span>
      <div className="min-w-0">
        <h3 className="pt-0.5 text-[15px] leading-snug">{d.question}</h3>
        <p className="mt-1.5 text-sm text-soft"><span className="font-medium text-foreground">Recomendado:</span> {d.recommended}</p>
        {open && (
          <dl id={`${d.id}-mas`} className="animate-rise mt-2.5 space-y-2 border-l-2 pl-3 text-sm text-soft">
            <div><dt className="inline font-medium text-foreground">Por qué se pregunta: </dt><dd className="inline">{d.context}</dd></div>
            <div><dt className="inline font-medium text-foreground">Si la respuesta es NO: </dt><dd className="inline">{d.ifNo}</dd></div>
          </dl>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
          <PersonChip id={d.askedById} size={18} />
          <span>{fmtSince(d.since)}</span>
          {d.projectId ? <ProjectLink id={d.projectId} /> : <OrgLink id={d.orgId} />}
          <button type="button" aria-expanded={open} aria-controls={open ? `${d.id}-mas` : undefined} aria-label={`${open ? 'Ver menos' : 'Ver contexto'} de ${d.code}`} onClick={onToggle} className="-my-1 inline-flex items-center gap-1 rounded py-1 font-medium text-soft hover:text-foreground">
            {open ? 'Ver menos' : 'Ver contexto'}
            <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} aria-hidden />
          </button>
        </div>
      </div>
      {isDirector && (
        <div className="flex gap-2 max-sm:col-start-2 max-sm:mt-3 sm:pt-0.5">
          <Button size="sm" className="h-9 min-w-14 max-sm:h-11 max-sm:flex-1" aria-label={`GO a ${d.code}`} onClick={() => actions.answerDecision(d.id, 'go')}>GO</Button>
          <Button size="sm" variant="outline" className="h-9 min-w-14 max-sm:h-11 max-sm:flex-1" aria-label={`NO a ${d.code}`} onClick={() => actions.answerDecision(d.id, 'no')}>NO</Button>
        </div>
      )}
    </li>
  )
}
