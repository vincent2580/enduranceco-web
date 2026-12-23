import { IA } from '@/nombre-asistente'
import { CheckCheck, FileText, ListPlus, Mail, MessageCircle, Mic, Paperclip, Pencil, Phone, Send, Smile, Sparkles, X, Zap } from 'lucide-react'
import { type ChangeEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { ActionMenu, Badge, Button } from '@/components/ui'
import { type ChatMsg, chatOf, extra, firstName, phoneOf } from '@/data/ficha'
import type { Contact, Org } from '@/data/types'
import { toDay } from '@/data/build'
import { capital, fmtAgo, fmtDay, fmtTime } from '@/lib/format'
import { personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Inicial } from './Inicial'

const EMOJI = ['👍', '🙂', '🙌', '👏', '✅', '📅']

/** Chat con cada persona de la organización. Arriba se cambia de una a otra. */
export function Chat({ org, people, person, waiting, onPick, onMail, onCall }: { org: Org; people: Contact[]; person: Contact; waiting: Set<string>; onPick: (id: string) => void; onMail: () => void; onCall: () => void }) {
  const i = people.indexOf(person)
  // En el ordenador el chat llena lo que queda de pantalla, para que el cuadro de escribir se vea siempre.
  const box = useRef<HTMLElement>(null)
  useEffect(() => {
    const fit = () => {
      const el = box.current!
      el.style.height = innerWidth >= 1024 ? `${innerHeight - Math.max(72, el.getBoundingClientRect().top) - 16}px` : ''
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(document.body)
    addEventListener('scroll', fit, { passive: true })
    addEventListener('resize', fit)
    return () => {
      watch.disconnect()
      removeEventListener('scroll', fit)
      removeEventListener('resize', fit)
    }
  }, [])
  const names = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = names.current!
    const tab = el.children[i] as HTMLElement
    el.scrollLeft = tab.offsetLeft - el.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2
  }, [i])
  return (
    <section ref={box} aria-label={`Chat con ${person.name}`} className="flex h-[calc(100dvh-15rem)] min-h-[32rem] flex-col lg:min-h-[28rem] overflow-hidden rounded-xl border bg-card shadow-card">
      <div ref={names} role="group" aria-label="Personas de la organización" className="flex shrink-0 gap-1 overflow-x-auto border-b bg-muted px-2 pt-2">
        {people.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === person.id} onClick={() => onPick(p.id)} title={`${p.name}, ${p.role}`} className={cn('flex min-w-24 flex-1 items-center gap-2 rounded-t-lg border border-b-0 px-2.5 py-1.5 text-left -outline-offset-2', p.id === person.id ? 'bg-card' : 'border-transparent hover:bg-card/60')}>
            <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{firstName(p.name)}</span><span className="block truncate text-xs text-muted-foreground">{p.role}</span></span>
            {waiting.has(p.id) && <span className="size-2 shrink-0 rounded-full bg-warn" role="img" aria-label="Espera respuesta" />}
          </button>
        ))}
      </div>
      <header className="shrink-0 border-b px-4 py-3">
        <div className="flex items-center gap-3">
          <Inicial name={person.name} className="size-10 text-sm" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-medium"><span className="truncate">{person.name}</span>{person.main && <Badge tone="primary">Principal</Badge>}</p>
            <ContactLine org={org} i={i} role={person.role} />
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" onClick={onCall}><Phone size={14} aria-hidden />Llamar</Button>
          <Button variant="outline" size="sm" onClick={onMail}><Mail size={14} aria-hidden />Correo</Button>
        </div>
      </header>
      <Conversacion key={person.id} org={org} people={people} person={person} />
    </section>
  )
}
function ContactLine({ org, i, role }: { org: Org; i: number; role: string }) {
  const { ds } = useHub()
  return <p className="tnum truncate text-[13px] text-muted-foreground">{role} · {phoneOf(ds, org, i)}</p>
}

function Conversacion({ org, people, person }: { org: Org; people: Contact[]; person: Contact }) {
  const { ds, me, actions } = useHub()
  const { msgs, reply } = chatOf(ds, org, people, person)
  const [text, setText] = useState('')
  const [hidden, setHidden] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const last = msgs.at(-1)
  const suggestion = !hidden && last && !last.byId ? reply : undefined
  // Siempre a la vista el último mensaje, también cuando cambia el alto del chat.
  useEffect(() => {
    const el = list.current!
    const down = () => { el.scrollTop = el.scrollHeight }
    down()
    const watch = new ResizeObserver(down)
    watch.observe(el)
    return () => watch.disconnect()
  }, [msgs.length])

  const send = (body: string, attachment?: string) => {
    if (!body.trim() && !attachment) return
    const at = new Date().toISOString()
    const all = extra(org).fichaChats ?? {}
    const msg: ChatMsg = { id: `chat-${at}`, at, byId: me.id, text: body.trim(), file: attachment }
    actions.updateRecord('org', org.id, { lastContact: at, fichaChats: { ...all, [person.id]: [...(all[person.id] ?? []), msg] } }, 'Mensaje enviado (simulado)')
    setText('')
  }
  const task = (m: ChatMsg) => {
    const at = new Date().toISOString()
    actions.updateRecord('org', org.id, { fichaTasks: [{ id: `tarea-${at}`, at, byId: me.id, text: `${person.name}: ${m.text}`, done: false }, ...(extra(org).fichaTasks ?? [])] }, 'Tarea creada desde el chat')
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.shiftKey) return
    e.preventDefault()
    send(text)
  }
  const attach = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (f) send('', f.name)
  }
  const f = firstName(person.name)
  const quick = [
    { label: 'Proponer una llamada', text: `${f}, ¿te va bien una llamada de 10 minutos mañana a las 10:00?` },
    { label: 'Pedir un documento', text: `${f}, ¿me puedes mandar el documento que comentamos?` },
    { label: 'Dar las gracias', text: `Gracias, ${f}. Me pongo con ello.` },
  ]
  return (
    <>
      <p className="flex shrink-0 items-center gap-2 bg-warn-soft px-4 py-1.5 text-xs text-warn"><MessageCircle size={13} aria-hidden />WhatsApp simulado: no se envía nada</p>
      <div ref={list} tabIndex={0} role="log" aria-label="Mensajes" className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-background px-3 py-3 -outline-offset-2">
        {!msgs.length && <p className="px-6 py-10 text-center text-sm text-muted-foreground">Todavía no has hablado con {f}. Escríbele el primer mensaje.</p>}
        {msgs.map((m, i) => {
          const by = m.byId ? personOf(ds, m.byId) : undefined
          const day = toDay(new Date(m.at))
          return (
            <div key={m.id}>
              {(i === 0 || toDay(new Date(msgs[i - 1].at)) !== day) && <p className="my-2 text-center"><span className="rounded-md bg-card px-2.5 py-1 text-xs text-muted-foreground">{capital(fmtDay(day))}</span></p>}
              <div className={cn('group flex items-center gap-1', by ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[84%] rounded-xl px-3 py-2 text-sm', by ? 'rounded-tr-sm bg-primary text-primary-foreground' : 'rounded-tl-sm border bg-card')}>
                  {m.file && <p className="flex items-center gap-2 font-medium break-all"><FileText size={16} className="shrink-0" aria-hidden />{m.file}</p>}
                  {m.text && <p className="break-words whitespace-pre-wrap">{m.text}</p>}
                  <p className={cn('tnum mt-0.5 flex items-center justify-end gap-1 text-xs', by ? 'text-primary-foreground/85' : 'text-muted-foreground')}>{by && <span className="mr-auto pr-3">{by.name}</span>}{fmtTime(m.at)}{by && <CheckCheck size={13} aria-hidden />}</p>
                </div>
                {!by && <Button variant="ghost" size="icon-sm" className="lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100" aria-label="Convertir en tarea" title="Convertir en tarea" onClick={() => task(m)}><ListPlus size={16} /></Button>}
              </div>
            </div>
          )
        })}
      </div>
      {suggestion && (
        <div className="shrink-0 border-t border-primary/30 bg-primary-soft px-3 py-2.5">
          <p className="flex items-center gap-2 text-[13px] font-medium text-primary"><Sparkles size={14} aria-hidden /><span className="flex-1">{IA.El} propone</span><button type="button" aria-label="Quitar la propuesta" onClick={() => setHidden(true)} className="rounded p-1 hover:bg-card"><X size={14} /></button></p>
          <p className="my-1.5 text-sm">{suggestion}</p>
          <div className="flex gap-2"><Button size="sm" onClick={() => send(suggestion)}><Send size={13} aria-hidden />Enviar</Button><Button size="sm" variant="outline" onClick={() => { setText(suggestion); setHidden(true); input.current!.focus() }}><Pencil size={13} aria-hidden />Editar</Button></div>
        </div>
      )}
      <div className="shrink-0 border-t p-2">
        <textarea ref={input} rows={text.length > 70 ? 3 : text.length > 34 ? 2 : 1} aria-label={`Mensaje para ${person.name}`} placeholder={`Escribe a ${f}`} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={key} className="block w-full resize-none rounded-lg bg-background px-3 py-2 text-sm placeholder:text-muted-foreground max-lg:text-base" />
        <div className="mt-1 flex items-center">
          <ActionMenu align="start" label="Emoji" trigger={<Button variant="ghost" size="icon-sm"><Smile size={17} /></Button>} items={EMOJI.map((x) => ({ label: x, onSelect: () => setText((v) => v + x) }))} />
          <Button variant="ghost" size="icon-sm" aria-label="Adjuntar" title="Adjuntar" onClick={() => file.current!.click()}><Paperclip size={17} /></Button>
          <input ref={file} type="file" onChange={attach} className="hidden" aria-label="Adjuntar al chat" />
          <ActionMenu align="start" label="Respuestas rápidas" trigger={<Button variant="ghost" size="icon-sm"><Zap size={17} /></Button>} items={quick.map((q) => ({ label: q.label, onSelect: () => setText(q.text) }))} />
          <Button variant="ghost" size="icon-sm" aria-label="Nota de voz" title="Nota de voz (simulada)" onClick={() => send('', 'Nota de voz, 0:07')}><Mic size={17} /></Button>
          <span className="mr-auto truncate pl-2 text-xs text-muted-foreground">{last ? `Último mensaje: ${fmtAgo(last.at)}` : ''}</span>
          <Button size="icon-sm" aria-label="Enviar" disabled={!text.trim()} onClick={() => send(text)}><Send size={15} /></Button>
        </div>
      </div>
    </>
  )
}
