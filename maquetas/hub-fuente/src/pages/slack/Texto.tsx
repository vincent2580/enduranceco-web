import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { channelOf, personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

const INLINE = /(`[^`\n]+`|(?<![\p{L}\d*])\*[^*\n]+\*(?![\p{L}\d*])|(?<![\p{L}\d_])_[^_\n]+_(?![\p{L}\d_])|~[^~\n]+~|@\{[\w-]+\}|#\{[\w-]+\}|@(?:canal|aquí)(?!\p{L})|https?:\/\/[^\s<>«»]+)/gu

/** Texto con el formato de Slack: *negrita*, _cursiva_, ~tachado~, `código`, listas, citas, enlaces, personas y canales. */
export function Texto({ text, className, onCheck }: { text: string; className?: string; onCheck?: (line: number) => void }) {
  const { ds, me } = useHub()
  const inline = (s: string): ReactNode[] =>
    s.split(INLINE).map((p, i) => {
      if (!(i % 2)) return p
      const inner = p.slice(1, -1)
      if (p[0] === '`') return <code key={i} className="rounded border bg-muted px-1 py-px font-mono text-[0.9em] text-bad">{inner}</code>
      if (p[0] === '*') return <strong key={i} className="font-semibold">{inline(inner)}</strong>
      if (p[0] === '_') return <em key={i}>{inline(inner)}</em>
      if (p[0] === '~') return <s key={i}>{inline(inner)}</s>
      if (p.startsWith('http')) return <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline underline-offset-2">{p}</a>
      if (p[0] === '#') { const c = channelOf(ds, p.slice(2, -1)); return c ? <Link key={i} to={`/slack?canal=${c.id}`} className="rounded bg-primary-soft px-1 font-medium text-primary hover:underline">#{c.name}</Link> : '#canal privado' }
      const id = p.match(/^@\{(.+)\}$/)?.[1]
      return <span key={i} className={cn('rounded px-1 font-medium', !id || id === me.id ? 'bg-warn-soft text-warn' : 'bg-primary-soft text-primary')}>{id ? `@${personOf(ds, id)?.name ?? id}` : p}</span>
    })
  const out: ReactNode[] = []
  let at = 0
  text.split(/```\n?/).forEach((block, b) => {
    if (b % 2) return out.push(<pre key={`c${b}`} className="my-1 overflow-x-auto rounded-lg border bg-muted px-3 py-2 font-mono text-[13px]">{block.replace(/\n$/, '')}</pre>)
    // El número de línea sirve para marcar las casillas del lienzo.
    at = text.indexOf(block, at)
    const base = text.slice(0, at).split('\n').length - 1
    block.split('\n').forEach((l, i) => {
      const key = `${b}-${i}`
      const check = l.match(/^- \[( |x)\] (.*)/), li = l.match(/^(?:[-•]|(\d+)\.) (.*)/), head = l.match(/^(#{1,2}) (.*)/)
      if (check) out.push(<label key={key} className="flex items-start gap-2 py-0.5"><input type="checkbox" checked={check[1] === 'x'} disabled={!onCheck} onChange={() => onCheck?.(base + i)} className="mt-1 size-4 accent-primary" /><span className={check[1] === 'x' ? 'text-muted-foreground line-through' : ''}>{inline(check[2])}</span></label>)
      else if (head) out.push(<p key={key} className={cn('font-heading pt-2 font-semibold', head[1].length === 1 ? 'text-lg' : 'text-base')}>{inline(head[2])}</p>)
      else if (li) out.push(<p key={key} className="flex gap-2 pl-2"><span aria-hidden>{li[1] ? `${li[1]}.` : '•'}</span><span className="min-w-0">{inline(li[2])}</span></p>)
      else if (l.startsWith('> ')) out.push(<p key={key} className="border-l-4 border-input pl-3 text-soft">{inline(l.slice(2))}</p>)
      else if (l) out.push(<p key={key}>{inline(l)}</p>)
      else if (i && i < block.split('\n').length - 1) out.push(<p key={key} aria-hidden className="h-2" />)
    })
  })
  return <div className={cn('break-words', className)}>{out}</div>
}
