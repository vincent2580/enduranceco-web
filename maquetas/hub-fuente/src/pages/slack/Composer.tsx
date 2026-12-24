import { AtSign, Bold, ChevronDown, Code, FileText, Hash, Image, Italic, Link2, List, Mic, Paperclip, Quote, SendHorizontal, Smile, Square, Strikethrough, Type, X } from 'lucide-react'
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Avatar } from '@/components/shared'
import { Button } from '@/components/ui'
import type { SlackFile } from '@/data/slack-extra'
import type { Channel, Person } from '@/data/types'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useSlack } from '@/state/slack'
import { Emojis, Globo, Horas } from './Globo'
import { COMANDOS, encodeAll, plainText, useWide } from './util'

interface Option { key: string; insert: string; icon: ReactNode; label: string; hint: string }
const size = (b: number) => (b < 1024 ? `${b} B` : b < 1_048_576 ? `${Math.round(b / 1024)} KB` : `${(b / 1_048_576).toFixed(1).replace('.', ',')} MB`)

/** Caja para escribir: formato, @personas, #canales, /comandos, emojis, archivos, nota de voz, borrador y envío programado. */
export function Composer({ channel, label, onSend, onCommand, onEditLast, threadOf, autoFocus }: {
  channel: Channel; label: string; onSend: (text: string, files: SlackFile[]) => void
  /** Devuelve true si el comando se ha hecho. */
  onCommand?: (name: string, arg: string) => boolean
  onEditLast?: () => void; threadOf?: string; autoFocus?: boolean
}) {
  const { ds, me } = useHub()
  const sl = useSlack()
  const wide = useWide()
  const key = threadOf ?? channel.id
  const box = useRef<HTMLTextAreaElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState(() => plainText(ds, sl.my.drafts[key] ?? ''))
  const [files, setFiles] = useState<SlackFile[]>([])
  const [format, setFormat] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [active, setActive] = useState(0)
  const [rec, setRec] = useState<number | null>(null)
  // El borrador se guarda al dejar de escribir y al cambiar de canal.
  const now = useRef(text)
  now.current = text
  const save = useRef(sl.draft)
  save.current = sl.draft
  useEffect(() => { const t = setTimeout(() => save.current(key, text), 600); return () => clearTimeout(t) }, [text, key])
  useEffect(() => () => save.current(key, now.current), [key])
  useEffect(() => { if (rec === null) return; const t = setTimeout(() => setRec(rec + 1), 1000); return () => clearTimeout(t) }, [rec])

  const q = token?.slice(1).toLowerCase() ?? ''
  const inside = (p: Person) => Number(channel.memberIds.includes(p.id))
  const options: Option[] = !token ? [] : token[0] === '@'
    ? [
        ...ds.people.filter((p) => p.id !== me.id && (!channel.private || inside(p)) && p.name.toLowerCase().startsWith(q)).sort((a, b) => inside(b) - inside(a)).map((p) => ({ key: p.id, insert: `@${p.name} `, icon: <Avatar person={p} size={22} />, label: p.name, hint: p.role })),
        ...(threadOf ? [] : [['canal', 'Avisa a todo el canal'], ['aquí', 'Avisa a quien está conectado']].filter(([n]) => n.startsWith(q)).map(([n, hint]) => ({ key: n, insert: `@${n} `, icon: <AtSign size={16} />, label: `@${n}`, hint }))),
      ].slice(0, 7)
    : token[0] === '#'
      ? ds.channels.filter((c) => !('dm' in c && c.dm) && c.name.includes(q)).slice(0, 7).map((c) => ({ key: c.id, insert: `#${c.name} `, icon: <Hash size={16} />, label: c.name, hint: c.topic }))
      : onCommand ? COMANDOS.filter(([n]) => n.startsWith(q)).map(([n, hint]) => ({ key: n, insert: `/${n} `, icon: <span className="font-mono">/</span>, label: `/${n}`, hint })) : []

  const change = (v: string, caret: number) => {
    setText(v)
    setActive(0)
    const before = v.slice(0, caret)
    setToken(before.match(/^\/[\p{L}]*$/u)?.[0] ?? before.match(/(?:^|\s)([@#][\p{L}\d-]*(?: \p{L}*)?)$/u)?.[1] ?? null)
  }
  const focusAt = (a: number, b = a) => requestAnimationFrame(() => { box.current?.focus(); box.current?.setSelectionRange(a, b) })
  const pick = (o: Option) => {
    const caret = box.current!.selectionStart, from = text.slice(0, caret).lastIndexOf(token![0])
    const next = text.slice(0, from) + o.insert
    setText(next + text.slice(caret))
    setToken(null)
    focusAt(next.length)
  }
  const insert = (s: string) => {
    const at = box.current!.selectionStart, before = text.slice(0, at)
    const next = `${before}${/^[@#]/.test(s) && before && !/\s$/.test(before) ? ' ' : ''}${s}`
    change(next + text.slice(box.current!.selectionEnd), next.length)
    focusAt(next.length)
  }
  const wrap = (m: string) => {
    const a = box.current!.selectionStart, b = box.current!.selectionEnd
    setText(text.slice(0, a) + m + text.slice(a, b) + m + text.slice(b))
    focusAt(a + m.length, b + m.length)
  }
  const prefix = (p: string) => {
    const a = text.lastIndexOf('\n', box.current!.selectionStart - 1) + 1, b = box.current!.selectionEnd
    const done = text.slice(a, b).split('\n').map((l) => p + l).join('\n')
    setText(text.slice(0, a) + done + text.slice(b))
    focusAt(a + done.length)
  }
  const clear = () => { setText(''); setFiles([]); setToken(null); sl.draft(key, ''); box.current?.focus() }
  const ready = !!text.trim() || files.length > 0
  const send = () => {
    if (!ready) return
    const cmd = text.trim().match(/^\/(\p{L}+)\s*([\s\S]*)$/u)
    if (cmd && onCommand?.(cmd[1].toLowerCase(), encodeAll(ds, cmd[2]))) return clear()
    onSend(encodeAll(ds, text), files)
    clear()
  }
  const attach = (list: FileList | null) => {
    setFiles((f) => [...f, ...[...(list ?? [])].map((x, i): SlackFile => ({ id: `${Date.now()}-${i}`, name: x.name, note: size(x.size), kind: x.type.startsWith('image/') ? 'imagen' : 'archivo', url: x.type.startsWith('image/') ? URL.createObjectURL(x) : undefined }))])
    if (input.current) input.current.value = ''
  }
  const onKey = (e: KeyboardEvent) => {
    if (options.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); return setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length) }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); return pick(options[active]) }
      if (e.key === 'Escape') { e.preventDefault(); return setToken(null) }
    }
    const mod = e.ctrlKey || e.metaKey
    if (mod && e.key === 'b') { e.preventDefault(); return wrap('*') }
    if (mod && e.key === 'i') { e.preventDefault(); return wrap('_') }
    if (e.key === 'ArrowUp' && !text && onEditLast) { e.preventDefault(); return onEditLast() }
    if (e.key === 'Enter' && !e.shiftKey && wide && !e.nativeEvent.isComposing) { e.preventDefault(); send() }
  }
  const tool = (name: string, icon: ReactNode, onClick: () => void, className?: string) => <button type="button" title={name} aria-label={name} onPointerDown={(e) => e.preventDefault()} onClick={onClick} className={cn('grid size-8 shrink-0 place-items-center rounded-md text-soft hover:bg-muted hover:text-primary', className)}>{icon}</button>

  return (
    <div className="relative">
      {options.length > 0 && (
        <ul role="listbox" aria-label="Sugerencias" className="absolute bottom-full left-0 z-20 mb-1.5 w-96 max-w-full rounded-xl border bg-popover p-1 shadow-lg">
          {options.map((o, i) => (
            <li key={o.key} role="option" aria-selected={i === active} onPointerDown={(e) => { e.preventDefault(); pick(o) }} className={cn('flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm hover:bg-muted', i === active && 'bg-muted')}>
              <span className="grid w-6 shrink-0 place-items-center text-muted-foreground">{o.icon}</span><span className="shrink-0 font-medium">{o.label}</span><span className="truncate text-xs text-muted-foreground">{o.hint}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1 rounded-xl border border-input bg-card focus-within:border-ring">
          {format && <div className="flex overflow-x-auto border-b px-1.5 py-0.5">{tool('Negrita', <Bold size={15} />, () => wrap('*'))}{tool('Cursiva', <Italic size={15} />, () => wrap('_'))}{tool('Tachado', <Strikethrough size={15} />, () => wrap('~'))}{tool('Código', <Code size={15} />, () => wrap('`'))}{tool('Lista', <List size={15} />, () => prefix('- '))}{tool('Cita', <Quote size={15} />, () => prefix('> '))}{tool('Enlace', <Link2 size={15} />, () => insert('https://'))}</div>}
          <textarea ref={box} value={text} rows={1} autoFocus={autoFocus} aria-label={label} placeholder={label} onChange={(e) => change(e.target.value, e.target.selectionStart)} onKeyDown={onKey} onBlur={() => setToken(null)} className="field-sizing-content block max-h-40 min-h-10 w-full resize-none rounded-xl bg-transparent px-3.5 pt-2.5 pb-1 text-sm outline-none placeholder:text-muted-foreground max-lg:text-base" />
          {files.length > 0 && <ul className="flex flex-wrap gap-2 px-3 pb-2">{files.map((f) => <li key={f.id} className="flex max-w-56 items-center gap-2 rounded-lg border bg-muted py-1 pr-1 pl-2 text-xs">{f.kind === 'imagen' ? <Image size={14} /> : f.kind === 'audio' ? <Mic size={14} /> : <FileText size={14} />}<span className="truncate">{f.name}</span><button type="button" aria-label={`Quitar ${f.name}`} onClick={() => setFiles(files.filter((x) => x.id !== f.id))} className="grid size-6 place-items-center rounded hover:bg-card"><X size={13} /></button></li>)}</ul>}
          {rec !== null ? (
            <div className="flex items-center gap-2 px-3 pb-2 text-sm"><span className="size-2 animate-pulse rounded-full bg-bad" /><span className="tnum flex-1">Nota de voz simulada · 0:{String(rec % 60).padStart(2, '0')}</span><Button size="sm" variant="ghost" onClick={() => setRec(null)}>Cancelar</Button><Button size="sm" variant="outline" onClick={() => { setFiles([...files, { id: `voz-${Date.now()}`, name: 'Nota de voz', kind: 'audio', note: `0:${String(Math.max(1, rec) % 60).padStart(2, '0')}` }]); setRec(null) }}><Square size={12} aria-hidden />Parar</Button></div>
          ) : (
            <div className="flex items-center px-1.5 pb-1">
              <input ref={input} type="file" multiple hidden onChange={(e) => attach(e.target.files)} />
              {tool('Adjuntar un archivo', <Paperclip size={16} />, () => input.current?.click())}
              {tool('Formato', <Type size={16} />, () => setFormat(!format), format ? 'bg-muted text-primary' : '')}
              <Globo label="Emoji" icon={<Smile size={16} />}>{(close) => <Emojis onPick={(e) => { insert(e); close() }} />}</Globo>
              {tool('Nombrar a una persona', <AtSign size={16} />, () => insert('@'))}
              {onCommand && tool('Comandos', <span className="font-mono text-base leading-none">/</span>, () => { if (!text) insert('/') }, 'max-sm:hidden')}
              {tool('Nota de voz', <Mic size={16} />, () => setRec(0))}
            </div>
          )}
        </div>
        <span className="mb-0.5 inline-flex shrink-0 rounded-lg bg-primary text-primary-foreground">
          <button type="button" disabled={!ready} onClick={send} className="inline-flex h-10 items-center gap-2 rounded-l-lg px-3.5 text-sm font-medium hover:bg-primary-hover disabled:opacity-60"><SendHorizontal size={15} aria-hidden /><span className="max-sm:sr-only">Enviar</span></button>
          <Globo label="Programar envío" height={232} width={240} icon={<ChevronDown size={15} />} className="h-10 w-7 rounded-l-none rounded-r-lg border-l border-white/25 text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground">
            {(close) => (text.trim() ? <Horas onPick={(iso) => { sl.schedule(channel.id, encodeAll(ds, text), iso, threadOf); clear(); close() }} /> : <p className="text-soft">Escribe el mensaje y elige aquí cuándo se envía.</p>)}
          </Globo>
        </span>
      </div>
    </div>
  )
}
