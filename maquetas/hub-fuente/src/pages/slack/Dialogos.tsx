import { FolderKanban } from 'lucide-react'
import { useState } from 'react'
import { MessageText } from '@/components/shared'
import { Badge, Button, Dialog, Textarea } from '@/components/ui'
import type { Message } from '@/data/types'
import { channelOf, orgOf, personOf, team } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { Campo, Select } from './campos'
import { plainText } from './util'

function Quote({ message }: { message: Message }) {
  const { ds } = useHub()
  return (
    <blockquote className="mb-4 rounded-lg bg-muted px-3 py-2.5 text-sm">
      <p className="text-[13px] text-muted-foreground">{personOf(ds, message.authorId)?.name} en #{channelOf(ds, message.channelId)?.name}</p>
      <p className="line-clamp-3"><MessageText text={message.text} /></p>
    </blockquote>
  )
}

/** "Convertir en tarea": título, proyecto y persona ya rellenos. */
export function TareaDialog({ message, onClose }: { message: Message; onClose: () => void }) {
  const { ds, me, actions } = useHub()
  const channel = channelOf(ds, message.channelId)
  const internal = ds.projects.find((p) => p.orgId === null) ?? ds.projects[0]
  const [title, setTitle] = useState(() => plainText(ds, message.text))
  const [projectId, setProject] = useState(message.linkedProjectId ?? channel?.projectId ?? internal.id)
  const [assigneeId, setAssignee] = useState(me.id)
  const create = () => {
    actions.messageToTask(message, { title, projectId, assigneeId })
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Convertir en tarea" text="La tarea queda enlazada con el mensaje. En el producto real también se crea en Jira.">
      <Quote message={message} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo label="Tarea" className="sm:col-span-2"><Textarea rows={2} value={title} onChange={(e) => setTitle(e.target.value)} /></Campo>
        <Campo label="Proyecto"><Select value={projectId} onChange={setProject} options={ds.projects.map((p) => ({ value: p.id, label: p.name }))} /></Campo>
        <Campo label="Quién la hace"><Select value={assigneeId} onChange={setAssignee} options={team(ds).map((p) => ({ value: p.id, label: p.id === me.id ? `${p.name} (tú)` : p.name }))} /></Campo>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!title.trim()} onClick={create}>Crear tarea</Button>
      </div>
    </Dialog>
  )
}

/** "Vincular a proyecto": un clic en el proyecto y queda hecho. El del canal va primero. */
export function VincularDialog({ message, onClose }: { message: Message; onClose: () => void }) {
  const { ds, actions } = useHub()
  const own = channelOf(ds, message.channelId)?.projectId
  const rows = [...ds.projects].sort((a, b) => Number(b.id === own) - Number(a.id === own))
  const link = (projectId: string) => {
    actions.linkMessage(message.id, projectId)
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Vincular a un proyecto" text="El mensaje queda marcado con el proyecto que elijas.">
      <Quote message={message} />
      <ul className="-mx-2">
        {rows.map((p) => (
          <li key={p.id}>
            <button type="button" disabled={p.id === message.linkedProjectId} onClick={() => link(p.id)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm enabled:hover:bg-muted">
              <FolderKanban size={16} className="shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{p.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{orgOf(ds, p.orgId)?.name ?? 'Proyecto interno'}</span>
              </span>
              {p.id === message.linkedProjectId ? <Badge>Ya vinculado</Badge> : p.id === own ? <Badge tone="primary">El de este canal</Badge> : null}
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
