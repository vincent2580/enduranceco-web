import { Hash, Lock, Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { Avatar } from '@/components/shared'
import { toast } from '@/components/toast'
import { Button, Dialog, Input, Textarea } from '@/components/ui'
import { type Conv, dmId, type Msg, STATUSES } from '@/data/slack-extra'
import { plural } from '@/lib/format'
import { cn } from '@/lib/utils'
import { personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { useSlack } from '@/state/slack'
import { Campo, Select } from './campos'
import { Quote } from './Dialogos'
import { Horas } from './Globo'
import { convLabel, encodeAll, titleText } from './util'

type Close = { onClose: () => void }

export function ReenviarDialog({ m, onClose }: { m: Msg } & Close) {
  const { ds, me, actions } = useHub()
  const sl = useSlack()
  const list = ds.channels.filter((c) => c.memberIds.includes(me.id) && c.id !== m.channelId)
  const [to, setTo] = useState(list[0]?.id ?? '')
  const [note, setNote] = useState('')
  const send = () => {
    const quote = m.text ? `:\n${m.text.split('\n').map((l) => `> ${l}`).join('\n')}` : ''
    const text = `${note.trim() ? `${encodeAll(ds, note.trim())}\n` : ''}> *${personOf(ds, m.authorId)?.name}* en ${convLabel(ds.channels.find((c) => c.id === m.channelId))}${quote}`
    // Los archivos viajan con el mensaje.
    if (m.files?.length) sl.post(to, text, { files: m.files })
    else actions.sendMessage(to, text)
    toast('Mensaje reenviado')
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Reenviar el mensaje">
      <Quote message={m} />
      <Campo label="A quién"><Select value={to} onChange={setTo} options={list.map((c) => ({ value: c.id, label: convLabel(c) }))} /></Campo>
      <Campo label="Añadir un comentario" className="mt-3"><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Campo>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!to} onClick={send}>Reenviar</Button></div>
    </Dialog>
  )
}
export function RecordarDialog({ m, onClose }: { m: Msg } & Close) {
  const { ds } = useHub()
  const sl = useSlack()
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="¿Cuándo te lo recuerdo?"><Quote message={m} /><div className="text-sm"><Horas onPick={(iso) => { sl.remind(titleText(ds, m.text), iso, m); onClose() }} /></div></Dialog>
  )
}

/** Elegir personas. Con una, abre el directo. Con varias, crea un grupo. */
function Personas({ value, onChange, skip = [] }: { value: string[]; onChange: (v: string[]) => void; skip?: string[] }) {
  const { ds } = useHub()
  return (
    <ul className="-mx-2 max-h-72 overflow-y-auto">
      {ds.people.filter((p) => !skip.includes(p.id)).map((p) => (
        <li key={p.id}><label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-muted"><input type="checkbox" checked={value.includes(p.id)} onChange={() => onChange(value.includes(p.id) ? value.filter((x) => x !== p.id) : [...value, p.id])} className="size-4 accent-primary" /><Avatar person={p} size={28} /><span className="min-w-0 flex-1"><span className="block font-medium">{p.name}</span><span className="block text-xs text-muted-foreground">{p.role}</span></span></label></li>
      ))}
    </ul>
  )
}
export function DirectoDialog({ onClose }: Close) {
  const { ds, me } = useHub()
  const sl = useSlack()
  const go = useNavigate()
  const [who, setWho] = useState<string[]>([])
  const open = () => {
    const ids = [me.id, ...who].sort()
    const same = (ds.channels as Conv[]).find((c) => c.dm && c.memberIds.length === ids.length && [...c.memberIds].sort().every((x, i) => x === ids[i]))
    go(`/slack?canal=${who.length === 1 ? dmId(me.id, who[0]) : same?.id ?? sl.create({ name: '', topic: '', memberIds: ids, dm: true })}`)
    onClose()
  }
  return <Dialog open onOpenChange={(o) => !o && onClose()} title="Mensaje nuevo" text="Elige a una persona, o a varias para un grupo."><Personas value={who} onChange={setWho} skip={[me.id]} /><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!who.length} onClick={open}>Escribir</Button></div></Dialog>
}
export function InvitarDialog({ channel, onClose }: { channel: Conv } & Close) {
  const sl = useSlack()
  const [who, setWho] = useState<string[]>([])
  return <Dialog open onOpenChange={(o) => !o && onClose()} title={`Añadir personas a #${channel.name}`}><Personas value={who} onChange={setWho} skip={channel.memberIds} /><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!who.length} onClick={() => { sl.join(channel.id, who); onClose() }}>Añadir</Button></div></Dialog>
}

/** Directorio de canales: unirse, salir y crear. */
export function CanalesDialog({ onClose }: Close) {
  const { ds, me } = useHub()
  const sl = useSlack()
  const go = useNavigate()
  const [creating, setCreating] = useState(false)
  const [q, setQ] = useState('')
  const [f, setF] = useState({ name: '', topic: '', private: false })
  const [who, setWho] = useState<string[]>([])
  const name = f.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\d-]/gu, '')
  const taken = ds.channels.some((c) => c.name === name)
  const open = (id: string) => { go(`/slack?canal=${id}`); onClose() }
  const save = (e: FormEvent) => { e.preventDefault(); open(sl.create({ name, topic: f.topic.trim(), private: f.private, memberIds: [me.id, ...who] })) }
  const rows = (ds.channels as Conv[]).filter((c) => !c.dm && `${c.name} ${c.topic}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={creating ? 'Canal nuevo' : 'Canales'}>
      {creating ? (
        <form onSubmit={save}>
          <Campo label="Nombre"><Input autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="plan-de-enero" /></Campo>
          {name && name !== f.name && <p className="mt-1 text-[13px] text-muted-foreground">Se llamará #{name}</p>}
          {taken && <p className="mt-1 text-[13px] text-bad">Ya hay un canal con ese nombre.</p>}
          <Campo label="De qué va" className="mt-3"><Input value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} /></Campo>
          <label className="my-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={f.private} onChange={(e) => setF({ ...f, private: e.target.checked })} className="size-4 accent-primary" />Privado: solo lo ven sus miembros</label>
          <Personas value={who} onChange={setWho} skip={[me.id]} />
          <div className="mt-4 flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setCreating(false)}>Atrás</Button><Button type="submit" disabled={!name || taken}>Crear canal</Button></div>
        </form>
      ) : (
        <>
          <div className="flex gap-2"><Input aria-label="Buscar canales" placeholder="Buscar canales" value={q} onChange={(e) => setQ(e.target.value)} /><Button className="shrink-0" onClick={() => setCreating(true)}><Plus size={15} aria-hidden />Crear</Button></div>
          <ul className="-mx-2 mt-3 max-h-96 overflow-y-auto">
            {rows.map((c) => {
              const mine = c.memberIds.includes(me.id)
              return <li key={c.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"><button type="button" onClick={() => open(c.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left text-sm">{c.private ? <Lock size={15} className="text-muted-foreground" /> : <Hash size={15} className="text-muted-foreground" />}<span className="min-w-0"><span className="block truncate font-medium">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{plural(c.memberIds.length, 'miembro')}{c.topic && ` · ${c.topic}`}</span></span></button><Button size="sm" variant={mine ? 'ghost' : 'outline'} onClick={() => (mine ? sl.leave(c.id, me.id) : sl.join(c.id, [me.id]))}>{mine ? 'Salir' : 'Unirse'}</Button></li>
            })}
          </ul>
        </>
      )}
    </Dialog>
  )
}

export function EstadoDialog({ onClose }: Close) {
  const sl = useSlack()
  const [f, setF] = useState({ emoji: sl.my.status?.emoji ?? '💬', text: sl.my.status?.text ?? '' })
  const [min, setMin] = useState('60')
  const inMin = (n: number) => new Date(Date.now() + n * 60_000).toISOString()
  const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.toISOString() }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Tu estado">
      <div className="flex flex-wrap gap-2">{STATUSES.map(([emoji, text, m]) => <button key={text} type="button" onClick={() => { setF({ emoji, text }); setMin(m ? String(m) : '0') }} className={cn('h-9 rounded-full border px-3 text-sm', f.text === text ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton hover:bg-boton-hover')}>{emoji} {text}</button>)}</div>
      <div className="mt-4 grid grid-cols-[4rem_1fr] gap-3 sm:grid-cols-[4rem_1fr_10rem]">
        <Campo label="Emoji"><Input value={f.emoji} onChange={(e) => setF({ ...f, emoji: e.target.value })} /></Campo>
        <Campo label="Qué haces"><Input value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Campo>
        <Campo label="Se borra" className="max-sm:col-span-2"><Select value={min} onChange={setMin} options={[{ value: '30', label: 'En 30 minutos' }, { value: '60', label: 'En 1 hora' }, { value: '120', label: 'En 2 horas' }, { value: '480', label: 'En 8 horas' }, { value: '0', label: 'No se borra' }]} /></Campo>
      </div>
      <div className="mt-4 flex justify-end gap-2">{sl.my.status && <Button variant="ghost" onClick={() => { sl.status(null); onClose() }}>Borrar estado</Button>}<Button disabled={!f.text.trim()} onClick={() => { sl.status({ emoji: f.emoji.trim() || '💬', text: f.text.trim(), until: Number(min) ? inMin(Number(min)) : null }); onClose() }}>Guardar</Button></div>
      <div className="mt-5 border-t pt-4">
        <p className="text-sm font-medium">Pausar notificaciones</p>
        <div className="mt-2 flex flex-wrap gap-2">{sl.my.pause ? <Button size="sm" onClick={() => { sl.pause(null); onClose() }}>Volver a activarlas</Button> : ([['30 minutos', () => inMin(30)], ['1 hora', () => inMin(60)], ['Hasta mañana', tomorrow]] as [string, () => string][]).map(([l, at]) => <Button key={l} size="sm" variant="outline" onClick={() => { sl.pause(at()); onClose() }}>{l}</Button>)}</div>
      </div>
    </Dialog>
  )
}
