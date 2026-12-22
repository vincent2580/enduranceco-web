import { IA } from '@/nombre-asistente'
import { FileText, LayoutTemplate, Link2, NotebookPen, Presentation, Table2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar } from '@/components/shared'
import { toast } from '@/components/toast'
import { Badge, Card } from '@/components/ui'
import type { Project, ProjectDocument } from '@/data/types'
import { capital, fmtDate, fmtDay } from '@/lib/format'
import { personOf, projectDecisions, projectTasks } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { shortName } from '../direccion/util'

const DOC_ICON: Record<ProjectDocument['kind'], typeof FileText> = { documento: FileText, hoja: Table2, presentación: Presentation, diseño: LayoutTemplate, acta: NotebookPen, enlace: Link2 }

const Parte = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-9 first:mt-0">
    <h2 className="mb-2.5 text-lg">{title}</h2>
    {children}
  </section>
)

/** Documento corto para entrar en un proyecto sin preguntar a nadie. Se rellena con los datos del Hub. */
export function Empieza({ p }: { p: Project }) {
  const { ds, me, answered } = useHub()
  const s = p.startHere
  const owner = personOf(ds, p.ownerId)!
  const waiting = projectDecisions(ds, p.id)
  // Decisiones ya tomadas: las escritas y las contestadas en la Cabina durante la demo.
  const taken = [
    ...s.decisions.map((d) => ({ key: d.date + d.text, date: d.date, text: d.text, byId: d.byId, badge: '', no: false })),
    ...answered.filter((d) => d.projectId === p.id).map((d) => ({ key: d.id, date: d.at, text: d.answer === 'go' ? d.recommended : d.ifNo, byId: d.byId, badge: `${d.code}: ${d.answer === 'go' ? 'GO' : 'NO'}`, no: d.answer === 'no' })),
  ].sort((a, b) => b.date.localeCompare(a.date))
  const history = [...s.history].sort((a, b) => b.date.localeCompare(a.date))
  const doc = s.documents[0]
  const free = projectTasks(ds, p.id).filter((t) => t.status === 'todo').sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'))[0]
  const updated = [...s.decisions.map((d) => d.date), ...s.history.map((h) => h.date), ...s.documents.map((d) => d.updated)].sort().at(-1)!
  const openDoc = (title: string) => toast('Documento de ejemplo', { detail: `«${title}» se abriría en su carpeta. En la maqueta no hay archivos.` })

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-start">
      <Card className="px-5 py-6 sm:px-8 sm:py-8">
        <article className="max-w-[72ch]">
          <Parte title="Para qué es">
            <p className="text-base leading-relaxed">{s.purpose}</p>
          </Parte>
          <Parte title="Cómo va">
            <p className="leading-relaxed">{p.healthNote} El siguiente hito es "{p.nextMilestone.title}", <span className="whitespace-nowrap">{fmtDay(p.nextMilestone.date)}</span>.</p>
          </Parte>
          <Parte title="Qué sigue">
            <ol>
              {s.nextSteps.map((t, i) => (
                <li key={t} className="relative flex gap-3.5 pb-3 last:pb-0">
                  {i < s.nextSteps.length - 1 && <span aria-hidden className="absolute top-6 bottom-0 left-3 border-l" />}
                  <span className={cn('tnum relative grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold', i === 0 ? 'bg-primary text-primary-foreground' : 'bg-muted text-soft')}>{i + 1}</span>
                  <span className={cn(i === 0 && 'font-medium')}>{t}{i === 0 && <Badge tone="primary" className="ml-2 align-[1px]">Ahora</Badge>}</span>
                </li>
              ))}
            </ol>
          </Parte>
          <Parte title="Qué se ha decidido">
            <ul className="space-y-3">
              {taken.map((d) => (
                <li key={d.key} className="grid grid-cols-1 gap-x-4 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
                  <span className="tnum pt-px text-[13px] text-muted-foreground">{fmtDate(d.date)}</span>
                  <span>{d.badge && <Badge tone={d.no ? 'bad' : 'ok'} className="mr-2 align-[1px]">{d.badge}</Badge>}{d.text} <span className="text-[13px] text-muted-foreground">{shortName(personOf(ds, d.byId)!)}</span></span>
                </li>
              ))}
            </ul>
          </Parte>
          {(waiting.length > 0 || p.openQuestions.length > 0) && (
            <Parte title="Qué falta por decidir">
              <ul className="space-y-2.5">
                {waiting.map((d) => <li key={d.id}><Badge tone="warn" className="mr-2 align-[1px]">{d.code}, espera respuesta</Badge>{d.question}</li>)}
                {p.openQuestions.map((q) => <li key={q}><Badge className="mr-2 align-[1px]">Pregunta abierta</Badge>{q}</li>)}
              </ul>
            </Parte>
          )}
          <Parte title="Cómo hemos llegado aquí">
            <ul className="space-y-3">
              {history.map((h) => (
                <li key={h.date + h.text} className="grid grid-cols-1 gap-x-4 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
                  <span className="tnum pt-px text-[13px] text-muted-foreground">{fmtDate(h.date)}</span>
                  <span>{h.text}</span>
                </li>
              ))}
            </ul>
          </Parte>
          <p className="mt-9 border-t pt-4 text-[13px] text-muted-foreground">{IA.El} mantiene esta página al día con Jira, Slack y las actas. {capital(shortName(owner))} la revisa. Última actualización: <span className="whitespace-nowrap">{fmtDay(updated)}</span>.</p>
        </article>
      </Card>

      <aside className="gap-7 max-lg:contents lg:grid lg:grid-cols-1">
        <section className="on-dark rounded-xl max-lg:order-first bg-sidebar p-5 text-sidebar-foreground">
          <h2 className="text-base">Si entras hoy</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-4.5 text-sm marker:font-semibold marker:text-signal">
            {doc && <li>Lee «{doc.title}».</li>}
            <li>{owner.id === me.id ? 'Eres responsable de este proyecto. Mira qué falta por decidir.' : `Habla con ${shortName(owner)}, que lleva el proyecto.`}</li>
            {free && <li>Mira la tarea {free.id}: {free.title}.</li>}
          </ol>
        </section>
        <section>
          <h2 className="mb-3 text-base">Personas</h2>
          <ul className="space-y-3.5">
            {s.people.map((x) => {
              const who = personOf(ds, x.personId)!
              return (
                <li key={x.personId} className="flex gap-3 text-sm">
                  <Avatar person={who} size={32} />
                  <div className="min-w-0"><p className="font-medium">{who.name}{who.availability !== 'disponible' && <Badge tone="info" className="ml-2">{who.availability === 'vacaciones' ? 'De vacaciones' : 'Ausente'}</Badge>}</p><p className="text-[13px] text-muted-foreground">{x.does}</p></div>
                </li>
              )
            })}
          </ul>
        </section>
        <section>
          <h2 className="mb-1.5 text-base">Documentos</h2>
          <ul className="-mx-2">
            {s.documents.map((d) => {
              const Icon = DOC_ICON[d.kind]
              return (
                <li key={d.title}>
                  <button type="button" onClick={() => openDoc(d.title)} className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-muted">
                    <Icon size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                    <span className="min-w-0"><span className="block font-medium">{d.title}</span><span className="block text-[13px] text-muted-foreground">{capital(d.kind)} de {shortName(personOf(ds, d.byId)!)}, {fmtDate(d.updated)}</span></span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </aside>
    </div>
  )
}
