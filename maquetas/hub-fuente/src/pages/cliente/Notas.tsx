import { Ellipsis, NotebookPen, Pencil, Pin, PinOff, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { PersonChip } from '@/components/shared'
import { ActionMenu, Button, Card, CardHeader, Textarea } from '@/components/ui'
import { type Note, notesOf } from '@/data/ficha'
import type { Contact, Org } from '@/data/types'
import { fmtWhen } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

/** Lo que el equipo apunta sobre el cliente. Las fijadas, primero. */
export function Notas({ org, people }: { org: Org; people: Contact[] }) {
  const { ds, me, actions } = useHub()
  const [text, setText] = useState('')
  const [edit, setEdit] = useState<{ id: string; text: string } | null>(null)
  const [all, setAll] = useState(false)
  const notes = notesOf(ds, org, people)
  // Como en el timeline: la más reciente arriba. Las fijadas, antes que todas.
  const sorted = [...notes].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at))
  const save = (fichaNotes: Note[], msg: string) => actions.updateRecord('org', org.id, { fichaNotes }, msg)
  const patch = (id: string, p: Partial<Note>, msg: string) => save(notes.map((n) => (n.id === id ? { ...n, ...p } : n)), msg)
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const at = new Date().toISOString()
    save([...notes, { id: `nota-${at}`, at, byId: me.id, text: text.trim() }], 'Nota guardada')
    setText('')
  }
  return (
    <Card className="border-t-3 border-t-primary">
      <CardHeader icon={<NotebookPen size={17} className="text-primary" aria-hidden />} title="Notas del equipo" text="Solo las veis vosotros, el cliente no" />
      <div className="px-5 pb-5">
        <form onSubmit={add} className="mb-3">
          <Textarea aria-label="Nota nueva" rows={text ? 3 : 1} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Apunta algo sobre ${org.name}`} className="block max-lg:text-base" />
          {text.trim() && <div className="mt-2 flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => setText('')}>Cancelar</Button><Button type="submit" size="sm">Guardar nota</Button></div>}
        </form>
        {!sorted.length && <p className="text-sm text-muted-foreground">Todavía no hay notas.</p>}
        <ul className="grid gap-2">
          {(all ? sorted : sorted.slice(0, 3)).map((n, k) => (
            <li key={n.id} className={cn('flex min-w-0 flex-col rounded-lg border p-3', k === 0 ? 'border-primary/40 bg-primary-soft' : 'bg-card', n.pinned && k > 0 && 'border-primary/30')}>
              {edit?.id === n.id ? (
                <>
                  <Textarea aria-label="Editar nota" autoFocus rows={3} value={edit.text} onChange={(e) => setEdit({ id: n.id, text: e.target.value })} />
                  <div className="mt-2 flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => setEdit(null)}>Cancelar</Button><Button size="sm" disabled={!edit.text.trim()} onClick={() => { patch(n.id, { text: edit.text.trim() }, 'Nota cambiada'); setEdit(null) }}>Guardar</Button></div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-2">
                    {n.pinned && <Pin size={14} className="mt-1 shrink-0 text-primary" role="img" aria-label="Fijada" />}
                    <p className={cn('min-w-0 flex-1 break-words whitespace-pre-wrap', k === 0 ? 'text-[15px] font-medium' : 'text-sm')}>{n.text}</p>
                    <ActionMenu label="Opciones de la nota" trigger={<Button variant="ghost" size="icon-sm" className="-mt-1.5 -mr-1.5"><Ellipsis size={16} /></Button>} items={[
                      { label: n.pinned ? 'Dejar de fijar' : 'Fijar arriba', icon: n.pinned ? <PinOff size={15} aria-hidden /> : <Pin size={15} aria-hidden />, onSelect: () => patch(n.id, { pinned: !n.pinned }, n.pinned ? 'Ya no está fijada' : 'Nota fijada') },
                      { label: 'Editar', icon: <Pencil size={15} aria-hidden />, onSelect: () => setEdit({ id: n.id, text: n.text }) },
                      { label: 'Borrar', icon: <Trash2 size={15} aria-hidden />, onSelect: () => save(notes.filter((x) => x.id !== n.id), 'Nota borrada') },
                    ]} />
                  </div>
                  <p className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2.5 text-[13px] text-muted-foreground"><PersonChip id={n.byId} size={18} /><time dateTime={n.at}>{fmtWhen(n.at)}</time></p>
                </>
              )}
            </li>
          ))}
        </ul>
        {sorted.length > 3 && <Button variant="ghost" size="sm" className="mt-2" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver las ${sorted.length}`}</Button>}
      </div>
    </Card>
  )
}
