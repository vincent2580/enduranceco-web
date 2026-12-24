import { AlignLeft, ArrowRight, Bell, Briefcase, Clock, Copy, Lock, Mail, MapPin, Pencil, Trash2, Users, Video, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PersonChip } from '@/components/shared'
import { toast } from '@/components/toast'
import { Button } from '@/components/ui'
import type { CalendarItem } from '@/data/types'
import { capital } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { dropEvents, putEvents } from '@/state/agenda'
import { calOf, type Ev, hhmm, NOTICES, quick, whenText } from './util'
import { chip, Linea, type Sitio, Ventana } from './Ventana'
import { toDay } from '@/data/build'

const ANSWER = { si: 'Va', quiza: 'Quizá', no: 'No va' }

/** Lo que hay en un evento y lo que se puede hacer con él. */
export function Tarjeta({ ev, sitio, onClose, onEdit, onCopy }: { ev: Ev; sitio: Sitio; onClose: () => void; onEdit: () => void; onCopy: () => void }) {
  const { ds, me, modules, actions } = useHub()
  const [ask, setAsk] = useState(false)
  const it = ev.item, t = ev.task
  const project = ds.projects.find((p) => p.id === (it?.projectId ?? t?.projectId))
  const org = ds.orgs.find((o) => o.id === it?.orgId)
  const hidden = it?.private && !it.attendeeIds.includes(me.id)
  const later = it?.series ? ds.calendar.filter((c) => c.series === it.series && c.start > it.start) : []
  const call = it && (it.call ?? it.place === 'Videollamada')
  const drop = (ids: string[]) => {
    actions.saveCalendar((o) => (t ? { patches: { ...o.patches, [`task:${t.id}`]: { ...o.patches[`task:${t.id}`], due: null, time: undefined } } } : dropEvents(o, ids)), { text: t ? 'Tarea sin fecha' : ids.length > 1 ? 'Eventos borrados' : 'Evento borrado', detail: t ? `${ev.title}. Sigue en su proyecto.` : ev.title })
    onClose()
  }
  const answer = (r: 'si' | 'quiza' | 'no') => actions.saveCalendar((o) => putEvents(o, [{ ...(it as CalendarItem), responses: { ...it!.responses, [me.id]: r } }]))
  const tool = 'text-muted-foreground'
  return (
    <Ventana label={ev.title} at={sitio} onClose={onClose} className="md:w-[24rem]">
      <div className="p-4">
        <div className="flex items-center gap-0.5">
          <span className="mr-auto flex items-center gap-2 text-[13px] font-medium text-soft"><span aria-hidden className={cn('size-2.5 rounded-full', calOf(ev.cal).dot)} />{hidden ? 'Privado' : calOf(ev.cal).one}</span>
          {ev.mine && !hidden && <Button variant="ghost" size="icon-sm" className={tool} aria-label="Editar" title="Editar" onClick={onEdit}><Pencil size={16} /></Button>}
          {(it || t) && !hidden && <Button variant="ghost" size="icon-sm" className={tool} aria-label="Duplicar" title="Duplicar" onClick={onCopy}><Copy size={16} /></Button>}
          {ev.mine && !hidden && <Button variant="ghost" size="icon-sm" className={tool} aria-label={t ? 'Quitar del calendario' : 'Borrar'} title={t ? 'Quitar del calendario' : 'Borrar'} onClick={() => (later.length ? setAsk(true) : drop([ev.id]))}><Trash2 size={16} /></Button>}
          <Button variant="ghost" size="icon-sm" className={tool} aria-label="Cerrar" onClick={onClose}><X size={17} /></Button>
        </div>
        <h2 className={cn('mt-1.5 text-xl', ev.done && 'text-muted-foreground line-through')}>{ev.title}</h2>
        {ask && <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-bad-soft p-2.5 text-sm"><span className="w-full font-medium">¿Qué borro?</span><Button size="sm" variant="danger" onClick={() => drop([ev.id])}>Solo este</Button><Button size="sm" variant="danger" onClick={() => drop([ev.id, ...later.map((c) => c.id)])}>Este y los siguientes</Button></div>}
        <div className="mt-2 grid text-sm [&>div>div]:py-2">
          <Linea icon={<Clock size={17} />}>{capital(whenText(ev))}{it?.series && <span className="block text-[13px] text-muted-foreground">Se repite</span>}</Linea>
          {ev.go && ev.from && <Linea icon={<Briefcase size={17} />}>{ev.from}</Linea>}
          {(project || org) && <Linea icon={<Briefcase size={17} />}>{project && <Link className="text-primary hover:underline" to={`/proyectos/${project.id}`}>{project.name}</Link>}{project && org && ' · '}{org && (modules.clientes ? <Link className="text-primary hover:underline" to={`/clientes/${org.id}`}>{org.name}</Link> : org.name)}</Linea>}
          {call && <Linea icon={<Video size={17} />}><button type="button" className="font-medium text-primary hover:underline" onClick={() => { onClose(); toast('Videollamada simulada', { detail: 'Aquí se abriría la sala.' }) }}>Unirse a la videollamada</button></Linea>}
          {it?.place && it.place !== 'Videollamada' && <Linea icon={<MapPin size={17} />}>{it.place}</Linea>}
          {ev.who.length > 0 && <Linea icon={<Users size={17} />}><ul className="grid gap-1.5">{ev.who.map((id) => <li key={id} className="flex items-center gap-2"><PersonChip id={id} />{it?.responses?.[id] && ev.who.length > 1 && <span className="text-[13px] text-muted-foreground">{ANSWER[it.responses[id]]}</span>}</li>)}</ul></Linea>}
          {!!it?.guests?.length && <Linea icon={<Mail size={17} />}><span className="break-words">{it.guests.join(', ')}</span></Linea>}
          {!!it?.notify?.length && ev.at !== null && <Linea icon={<Bell size={17} />}>{NOTICES.filter((n) => it.notify!.includes(n.min)).map((n) => n.label).join(', ')}</Linea>}
          {(it?.prep || t?.notes) && <Linea icon={<AlignLeft size={17} />}><p className="whitespace-pre-line">{it?.prep ?? t?.notes}</p></Linea>}
          {it?.private && <Linea icon={<Lock size={17} />}>{hidden ? 'Solo se ve que está ocupado.' : 'Privado: los demás solo ven «Ocupado».'}</Linea>}
        </div>
        {it && !hidden && ev.who.includes(me.id) && ev.who.length > 1 && (
          <div role="group" aria-label="¿Vas a ir?" className="mt-3 flex items-center gap-1.5 border-t pt-3"><span className="mr-auto text-sm font-medium">¿Vas a ir?</span>{([['si', 'Sí'], ['quiza', 'Quizá'], ['no', 'No']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={it.responses?.[me.id] === k} onClick={() => answer(k)} className={chip(it.responses?.[me.id] === k)}>{l}</button>)}</div>
        )}
        {t && ev.mine && !ev.done && (
          <div className="mt-3 border-t pt-3">
            <p className="mb-2 text-sm font-medium">Pasar a</p>
            <div className="flex flex-wrap gap-1.5">{quick().map((q) => <button key={q.label} type="button" className={chip(false)} onClick={() => { actions.saveCalendar((o) => ({ patches: { ...o.patches, [`task:${t.id}`]: { ...o.patches[`task:${t.id}`], due: toDay(new Date(q.at)), time: hhmm(q.at) } } }), { text: 'Tarea movida', detail: `${t.title} · ${q.label.toLowerCase()}` }); onClose() }}>{q.label}</button>)}</div>
            <Button className="mt-3 w-full" onClick={() => { actions.setTaskStatus(t.id, 'done'); onClose() }}>Marcar como hecha</Button>
          </div>
        )}
        {ev.go && <Button asChild className="mt-3 w-full"><Link to={ev.go}>{ev.cal === 'hito' ? 'Abrir el proyecto' : ev.cal === 'ficha' ? 'Abrir la ficha' : 'Abrir en Tráfico'}<ArrowRight size={15} aria-hidden /></Link></Button>}
      </div>
    </Ventana>
  )
}
