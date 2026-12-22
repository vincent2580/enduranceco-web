import { IA } from '@/nombre-asistente'
import { FileText, Mail, MessageSquare, NotebookPen, ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { EmptyState, OrgLink, ProjectLink } from '@/components/shared'
import { Badge, Button, Card, CardHeader, Dialog, Textarea } from '@/components/ui'
import type { Draft } from '@/data/types'
import { capital, fmtWhen } from '@/lib/format'
import { draftsFor } from '@/lib/selectors'
import { useHub } from '@/state/hub'

const ICON = { correo: Mail, acta: NotebookPen, informe: FileText, propuesta: ReceiptText, mensaje: MessageSquare }

/** Borradores que el asistente ha dejado listos. Nada sale sin que la persona lo apruebe. */
export function Preparado() {
  const { ds, me, actions } = useHub()
  const rows = draftsFor(ds, me.id)
  const [open, setOpen] = useState<Draft | null>(null)
  const [text, setText] = useState('')
  const finish = (result: 'aprobado' | 'descartado') => {
    actions.resolveDraft(open!.id, result)
    setOpen(null)
  }
  return (
    <Card>
      <CardHeader title={`${IA.El} ha preparado`} text="Borradores para revisar. Nada se envía sin tu visto bueno." />
      {rows.length === 0 ? (
        <div className="px-5 pb-5"><EmptyState title="Ningún borrador pendiente" /></div>
      ) : (
        <ul className="divide-y border-t">
          {rows.map((d) => {
            const Icon = ICON[d.kind]
            return (
              <li key={d.id} className="flex flex-wrap items-center gap-x-3 gap-y-2.5 px-5 py-3.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><Icon size={16} aria-hidden /></span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-medium">{d.title}</p>
                  <p className="flex flex-wrap gap-x-2 text-[13px] text-muted-foreground">
                    <span>{capital(d.kind)}, {fmtWhen(d.readyAt)}</span>
                    {d.projectId ? <ProjectLink id={d.projectId} /> : <OrgLink id={d.orgId} />}
                  </p>
                </div>
                <Button size="sm" variant="outline" className="max-sm:ml-11" onClick={() => { setOpen(d); setText(d.body) }}>Revisar</Button>
              </li>
            )
          })}
        </ul>
      )}
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={open?.title ?? ''} text={open?.to ? `Para: ${open.to}` : undefined} className="sm:w-[min(38rem,calc(100vw-2rem))]">
        {open && (
          <>
            <Textarea aria-label="Texto del borrador" value={text} onChange={(e) => setText(e.target.value)} rows={Math.min(14, open.body.split('\n').length + 4)} className="leading-relaxed" />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone="warn" className="mr-auto">Envío simulado</Badge>
              <Button variant="ghost" onClick={() => finish('descartado')}>Descartar</Button>
              <Button onClick={() => finish('aprobado')}>{open.to ? 'Aprobar y enviar' : 'Aprobar y guardar'}</Button>
            </div>
          </>
        )}
      </Dialog>
    </Card>
  )
}
