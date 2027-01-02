import { IA } from '@/nombre-asistente'
import { Lightbulb, Lock, PenLine, Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { EmptyState } from '@/components/shared'
import { Badge, Button, Card, CardHeader, Input, Switch } from '@/components/ui'
import { FORMATS, type Idea } from '@/data/trafico'
import type { Tone } from '@/lib/constants'
import { useHub } from '@/state/hub'
import type { AutoKey, Trafico } from '@/state/trafico'
import { LlevaA } from './LlevaA'
import { NetList, useOwners } from './util'

const SIGNAL: Record<Idea['signal'], { label: string; tone: Tone }> = {
  sube: { label: 'Está subiendo', tone: 'ok' },
  nuevo: { label: 'Tema nuevo', tone: 'info' },
  constante: { label: 'Funciona siempre', tone: 'neutral' },
  vuestra: { label: 'Idea vuestra', tone: 'primary' },
}
const AUTO: { key: AutoKey; label: string; text: string }[] = [
  { key: 'temas', label: 'Buscar temas', text: 'Cada mañana, en vuestras seis redes' },
  { key: 'guiones', label: 'Preparar guiones', text: 'De las ideas que elijáis' },
  { key: 'montaje', label: 'Montar un primer borrador', text: 'Con vuestras fotos y vídeos' },
  { key: 'correos', label: 'Enviar los correos', text: 'Los de cada formulario' },
]

export function Ideas({ t, open }: { t: Trafico; open: (id: string) => void }) {
  const { me } = useHub()
  const owners = useOwners()
  const [text, setText] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    t.addIdea(text.trim())
    setText('')
  }
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <form onSubmit={submit} className="flex gap-2">
          <Input value={text} onChange={(e) => setText(e.target.value)} aria-label="Apunta una idea" placeholder="Apunta una idea: algo que os haya pasado hoy vendiendo" className="h-11 [--campo:var(--card)]" />
          <Button type="submit" variant="outline" className="h-11" disabled={!text.trim()}><Plus size={16} aria-hidden />Apuntar</Button>
        </form>
        {!t.ideas.length && <EmptyState title="No quedan ideas" text={`${IA.El} traerá más mañana. También puedes apuntar una tuya.`} />}
        {t.ideas.map((i) => (
          <Card key={i.id} className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={SIGNAL[i.signal].tone}>{SIGNAL[i.signal].label}</Badge>
              <span className="text-[13px] text-muted-foreground">{FORMATS[i.format].label}</span>
              <NetList ids={i.nets} />
            </div>
            <h2 className="mt-3 text-lg">{i.title}</h2>
            {i.hook !== i.title && <p className="mt-1 text-soft">Gancho: {i.hook}</p>}
            <p className="mt-2 text-sm text-muted-foreground">{i.why}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => open(t.ideaToPiece(i, owners[1].id === me.id ? 1 : 0))}><PenLine size={15} aria-hidden />Preparar guion</Button>
              <LlevaA t={t} value={i.offer} onChange={(id) => t.setIdeaOffer(i.id, id)} de={i.title} />
              <Button variant="ghost" onClick={() => t.dropIdea(i)}>Descartar</Button>
            </div>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader title="Lo que hace solo" icon={<Lightbulb size={17} className="text-primary" aria-hidden />} />
        <ul className="divide-y border-t">
          {AUTO.map((a) => (
            <li key={a.key} className="flex items-center gap-3 px-5 py-3">
              <label htmlFor={`auto-${a.key}`} className="min-w-0 flex-1 cursor-pointer">
                <span className="block text-sm font-medium">{a.label}</span>
                <span className="block text-[13px] text-muted-foreground">{a.text}</span>
              </label>
              <Switch id={`auto-${a.key}`} checked={t.auto[a.key]} onCheckedChange={(v) => t.setAuto(a.key, v)} />
            </li>
          ))}
          <li className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">Publicar</span>
              <span className="block text-[13px] text-muted-foreground">Siempre con vuestro visto bueno</span>
            </span>
            <Lock size={17} className="mx-3 shrink-0 text-muted-foreground" aria-hidden />
          </li>
        </ul>
        <p className="border-t px-5 py-3 text-[13px] text-muted-foreground">En la demo, los temas y sus señales son inventados.</p>
      </Card>
    </div>
  )
}
