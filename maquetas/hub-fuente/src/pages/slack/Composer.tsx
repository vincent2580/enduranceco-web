import { IA } from '@/nombre-asistente'
import { AtSign, SendHorizontal } from 'lucide-react'
import { type KeyboardEvent, useId, useRef, useState } from 'react'
import { Avatar } from '@/components/shared'
import { Button } from '@/components/ui'
import type { Channel, Person } from '@/data/types'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { encodeMentions, useWide } from './util'

/** Caja para escribir. El envío es simulado y siempre dice a nombre de quién sale. */
export function Composer({ channel, label, onSend, autoFocus, compact }: { channel: Channel; label: string; onSend: (text: string) => void; autoFocus?: boolean; compact?: boolean }) {
  const { ds, me } = useHub()
  const wide = useWide()
  const listId = useId()
  const box = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState('')
  /** Lo escrito después de la última @, o null si no se está nombrando a nadie. */
  const [query, setQuery] = useState<string | null>(null)
  const [active, setActive] = useState(0)

  const inChannel = (p: Person) => Number(channel.memberIds.includes(p.id))
  const people = query === null ? [] : ds.people.filter((p) => p.id !== me.id && (!channel.private || inChannel(p)) && p.name.toLowerCase().startsWith(query.toLowerCase())).sort((a, b) => inChannel(b) - inChannel(a)).slice(0, 6)

  const change = (value: string, caret: number) => {
    setText(value)
    setActive(0)
    setQuery(value.slice(0, caret).match(/(?:^|\s)@(\p{L}*(?: \p{L}*)?)$/u)?.[1] ?? null)
  }
  const focusAt = (caret: number) =>
    requestAnimationFrame(() => {
      box.current?.focus()
      box.current?.setSelectionRange(caret, caret)
    })
  const pick = (p: Person) => {
    const caret = box.current!.selectionStart
    const next = `${text.slice(0, text.slice(0, caret).lastIndexOf('@'))}@${p.name} `
    setText(next + text.slice(caret))
    setQuery(null)
    focusAt(next.length)
  }
  const startMention = () => {
    const at = box.current!.selectionStart
    const before = text.slice(0, at)
    const next = `${before}${before && !/\s$/.test(before) ? ' ' : ''}@`
    change(next + text.slice(at), next.length)
    focusAt(next.length)
  }
  const send = () => {
    if (!text.trim()) return
    onSend(encodeMentions(ds, text))
    setText('')
    setQuery(null)
    box.current?.focus()
  }
  const onKey = (e: KeyboardEvent) => {
    if (people.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        return setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : people.length - 1)) % people.length)
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        return pick(people[active])
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        return setQuery(null)
      }
    }
    if (e.key === 'Enter' && !e.shiftKey && wide && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="relative">
      {people.length > 0 && (
        <ul id={listId} role="listbox" aria-label="Personas" className="animate-rise absolute bottom-full left-0 z-20 mb-1.5 w-72 max-w-full rounded-xl border bg-popover p-1 shadow-lg">
          {people.map((p, i) => (
            <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === active} onPointerDown={(e) => { e.preventDefault(); pick(p) }} className={cn('flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-muted', i === active && 'bg-muted')}>
              <Avatar person={p} size={24} />
              <span className="shrink-0 font-medium">{p.name}</span>
              <span className="truncate text-xs text-muted-foreground">{p.role}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="rounded-xl border border-input bg-card focus-within:border-ring">
        <textarea
          ref={box}
          value={text}
          rows={compact ? 1 : 2}
          autoFocus={autoFocus}
          aria-label={label}
          placeholder={label}
          aria-autocomplete="list"
          aria-controls={people.length ? listId : undefined}
          aria-activedescendant={people.length ? `${listId}-${active}` : undefined}
          onChange={(e) => change(e.target.value, e.target.selectionStart)}
          onKeyDown={onKey}
          onBlur={() => setQuery(null)}
          className="field-sizing-content block max-h-40 min-h-10 w-full resize-none rounded-xl bg-transparent px-3 pt-2.5 pb-1 text-sm outline-none placeholder:text-muted-foreground max-lg:text-base"
        />
        <div className="flex items-center gap-1 px-1.5 pb-1.5">
          <Button variant="ghost" size="icon-sm" aria-label="Nombrar a una persona" onClick={startMention}><AtSign size={16} /></Button>
          <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground"><span className="max-sm:hidden">Se envía vía {IA.el} </span><span className="sm:hidden">Vía {IA.el}, </span>a nombre de <span className="font-medium text-soft">{me.name}</span></p>
          <Button size="sm" onClick={send} disabled={!text.trim()}><SendHorizontal size={14} aria-hidden />Enviar</Button>
        </div>
      </div>
    </div>
  )
}
