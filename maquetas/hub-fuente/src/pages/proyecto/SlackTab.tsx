import { IA } from '@/nombre-asistente'
import { ArrowRight, Hash } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared'
import type { Project } from '@/data/types'
import { channelOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { CanalDeProyecto } from '../slack/ChannelView'

/** El canal del proyecto, para leer y escribir sin salir de la ficha. */
export function SlackTab({ p }: { p: Project }) {
  const { ds } = useHub()
  const channel = channelOf(ds, p.channelId)
  if (!channel) return <EmptyState title="Este proyecto no tiene canal propio" text={`El equipo habla de él en otros canales. ${IA.El} puede proponer uno cuando haya suficientes mensajes.`} />
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <p className="flex min-w-0 items-center gap-1.5"><Hash size={15} className="shrink-0 text-muted-foreground" aria-hidden /><span className="font-medium">{channel.name}</span><span className="truncate text-muted-foreground">{channel.topic}</span></p>
        <Link to={`/slack?canal=${channel.id}`} className="flex items-center gap-1 font-medium text-primary hover:underline">Abrir en Slack<ArrowRight size={14} aria-hidden /></Link>
      </div>
      <CanalDeProyecto channelId={channel.id} variant="incrustado" />
    </>
  )
}
