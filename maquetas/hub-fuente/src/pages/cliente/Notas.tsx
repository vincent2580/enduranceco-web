import { Pencil, Pin, PinOff, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useRef, useState } from 'react'
import { PersonChip } from '@/components/shared'
import { Button, Textarea } from '@/components/ui'
import { arribaDe, type Note, notesOf, vivas } from '@/data/ficha'
import type { Contact, Org } from '@/data/types'
import { fmtWhen } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

const CAJA = 'overflow-hidden rounded-xl border border-nota-linea bg-nota text-nota-tinta'
const Cabecera = ({ children }: { children: string }) => <h3 className="bg-nota-cabecera px-4 py-2.5 font-sans text-[13px] leading-5 font-semibold tracking-normal text-white">{children}</h3>
const CAMPO = 'block max-lg:text-base'

/** Nada se pierde: editar añade una nota que recuerda lo que decía la anterior, y las dos siguen en el timeline. */
function useNotas(org: Org, people: Contact[]) {
  const { ds, me, actions } = useHub()
  const all = notesOf(ds, org, people)
  const save = (fichaNotes: Note[], msg: string) => actions.updateRecord('org', org.id, { fichaNotes }, msg)
  /** Una persona solo tiene una nota fijada. */
  const suelta = (list: Note[], byId: string) => list.map((n) => (n.byId === byId && n.pinned ? { ...n, pinned: false } : n))
  const nueva = (n: Omit<Note, 'id' | 'at' | 'byId'>): Note => { const at = new Date().toISOString(); return { ...n, id: `nota-${at}`, at, byId: me.id } }
  return {
    me, all,
    add: (text: string, pinned = false) => save([...suelta(all, me.id), nueva(pinned ? { text, pinned } : { text })], pinned ? 'Nota guardada y fijada' : 'Nota guardada'),
    edit: (n: Note, text: string) => save([...suelta(all, me.id), nueva({ text, pinned: n.pinned, de: n.id, antes: n.text })], 'Nota cambiada'),
    pin: (n: Note) => save(suelta(all, n.byId).map((x) => (x.id === n.id ? { ...x, pinned: !n.pinned } : x)), n.pinned ? 'Nota sin fijar' : 'Nota fijada'),
    remove(n: Note) {
      // Con la nota se van sus versiones anteriores.
      const fuera = new Set<string>()
      for (let x: Note | undefined = n; x; x = all.find((y) => y.id === x!.de)) fuera.add(x.id)
      save(all.filter((x) => !fuera.has(x.id)), 'Nota borrada')
    },
  }
}

function Una({ n, u, borrar, className }: { n: Note; u: ReturnType<typeof useNotas>; borrar?: boolean; className?: string }) {
  const [text, setText] = useState<string | null>(null)
  const mine = n.byId === u.me.id, boton = 'text-nota-tinta hover:bg-muted'
  return (
    <article data-nota={n.id} data-fijada={n.pinned || undefined} className={cn('min-w-0 px-4 py-3', className)}>
      <header className="flex min-h-8 flex-wrap items-center gap-x-2.5 text-[13px] text-nota-suave">
        {n.pinned && <Pin size={14} className="shrink-0 fill-current text-nota-tinta" role="img" aria-label="Fijada" />}
        <PersonChip id={n.byId} size={18} /><time dateTime={n.at}>{fmtWhen(n.at)}{n.de && ' · cambiada'}</time>
        {text === null && <span className="ml-auto flex gap-0.5">
          <Button variant="ghost" size="sm" className={boton} aria-pressed={!!n.pinned} onClick={() => u.pin(n)}>{n.pinned ? <PinOff size={14} aria-hidden /> : <Pin size={14} aria-hidden />}{n.pinned ? 'Desfijar' : 'Fijar'}</Button>
          {mine && <Button variant="ghost" size="sm" className={boton} onClick={() => setText(n.text)}><Pencil size={14} aria-hidden />Editar</Button>}
          {mine && borrar && <Button variant="ghost" size="icon-sm" className={boton} aria-label="Borrar la nota" title="Borrar la nota" onClick={() => u.remove(n)}><Trash2 size={14} aria-hidden /></Button>}
        </span>}
      </header>
      {text === null ? <p className="text-sm break-words whitespace-pre-wrap">{n.text}</p> : (
        <form className="mt-1" onSubmit={(e) => { e.preventDefault(); if (text.trim() !== n.text) u.edit(n, text.trim()); setText(null) }}>
          <Textarea aria-label="Editar la nota" autoFocus rows={3} value={text} onChange={(e) => setText(e.target.value)} className={CAMPO} />
          <div className="mt-2 flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" onClick={() => setText(null)}>Cancelar</Button><Button type="submit" size="sm" disabled={!text.trim()}>Guardar</Button></div>
        </form>
      )}
    </article>
  )
}

/** El pie del recuadro: una franja de color donde se escribe, con los botones a la vista solo cuando hay algo escrito. */
function Nueva({ u, id }: { u: ReturnType<typeof useNotas>; id?: string }) {
  const [text, setText] = useState('')
  const [fijar, setFijar] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)
  const limpia = () => { setText(''); setFijar(false) }
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    u.add(text.trim(), fijar)
    limpia()
  }
  return (
    <form onSubmit={add} onClick={(e) => { if (!(e.target as Element).closest('button')) box.current?.focus() }} className="cursor-text bg-[var(--campo)]">
      <div className="flex items-start gap-2 px-4 py-3">
        <textarea ref={box} id={id} aria-label="Nota nueva" rows={1} value={text} onChange={(e) => setText(e.target.value)} placeholder="Apunta una nota" className="field-sizing-content block max-h-60 min-h-5 min-w-0 flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-nota-suave max-lg:text-base" />
        {!text.trim() && <Plus size={18} className="shrink-0 text-nota-suave" aria-hidden />}
      </div>
      {text.trim() && (
        <div className="-mt-1 flex items-center gap-1.5 px-2 pb-2.5 pr-4">
          <Button type="button" variant="ghost" size="sm" aria-pressed={fijar} onClick={() => setFijar(!fijar)} className="mr-auto text-nota-tinta hover:bg-nota-linea aria-pressed:text-primary"><Pin size={14} className={cn(fijar && 'fill-current')} aria-hidden />{fijar ? 'Se fijará' : 'Fijar'}</Button>
          <Button type="button" variant="ghost" size="sm" className="text-nota-tinta hover:bg-nota-linea" onClick={limpia}>Cancelar</Button>
          <Button type="submit" size="sm">Guardar nota</Button>
        </div>
      )}
    </form>
  )
}

/** Encima de la actividad: una nota por persona, la última o la que tenga fijada. */
export function NotasArriba({ org, people }: { org: Org; people: Contact[] }) {
  const u = useNotas(org, people), list = arribaDe(u.all)
  return (
    <section aria-label="Notas" data-notas-arriba className={CAJA}>
      <Cabecera>Notas</Cabecera>
      {list.map((n) => <Una key={n.id} n={n} u={u} className="border-b border-nota-linea" />)}
      <Nueva u={u} id="nota-nueva" />
    </section>
  )
}

/** Pestaña «Notas»: todas, para fijar, editar o borrar. */
export function NotasTab({ org, people }: { org: Org; people: Contact[] }) {
  const u = useNotas(org, people), list = [...vivas(u.all)].sort((a, b) => b.at.localeCompare(a.at))
  return (
    list.length ? (
      <div className={CAJA}>
        <Cabecera>Todas las notas</Cabecera>
        {list.map((n) => <Una key={n.id} n={n} u={u} borrar className="border-nota-linea not-last:border-b" />)}
      </div>
    ) : <p className="text-sm text-muted-foreground">Todavía no hay notas.</p>
  )
}
