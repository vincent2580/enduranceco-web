import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState, PageHeader } from '@/components/shared'
import { channelOf, myChannels } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { SlackScope } from '@/state/slack'
import { ChannelView } from './slack/ChannelView'
import { Lateral, Reunion } from './slack/Lateral'
import { Actividad, ArchivosTodos, Automatizaciones, Buscar, Guardados, Hilos, Pendientes } from './slack/Vistas'
import { useWide } from './slack/util'

export default function Slack() {
  return <SlackScope><Pantalla /></SlackScope>
}

/** Escritorio: panel oscuro y conversación en una sola pieza. Móvil: primero la lista, luego la conversación a pantalla completa. */
function Pantalla() {
  const { ds, me } = useHub()
  const wide = useWide()
  const [params] = useSearchParams()
  const asked = params.get('vista') ?? (params.get('filtro') === 'menciones' ? 'actividad' : null)
  const vista = asked === 'lista' ? null : asked
  const channelId = vista ? null : params.get('canal') ?? (wide ? (myChannels(ds, me.id)[0]?.id ?? null) : null)
  const channel = channelOf(ds, channelId)
  const q = params.get('q') ?? ''
  const views: Record<string, () => ReactNode> = {
    hilos: () => <Hilos />, actividad: () => <Actividad />, guardados: () => <Guardados />, pendientes: () => <Pendientes />, archivos: () => <ArchivosTodos />, automatizaciones: () => <Automatizaciones />, buscar: () => <Buscar q={q} />,
  }
  const view = vista && views[vista] ? views[vista]() : channelId ? <ChannelView channelId={channelId} highlightId={params.get('mensaje') ?? undefined} openThread={params.has('hilo')} /> : <div className="grid place-items-center bg-card p-6"><EmptyState title="No estás en ningún canal" text="Elige uno con el + de «Canales»." /></div>

  if (!wide && (vista || channelId))
    return (
      <div className="-mx-4 -mt-6 -mb-28 grid h-[calc(100dvh-9.8125rem-env(safe-area-inset-bottom))] grid-rows-[auto_minmax(0,1fr)]">
        <div><h1 className="sr-only">Slack{channel ? `, ${channel.name}` : ''}</h1><Reunion className="m-2" /></div>
        {view}
      </div>
    )
  if (!wide) return <><PageHeader title="Slack" /><Lateral current={null} q={q} /></>
  return (
    <div className="-mb-10 flex h-[calc(100dvh-6.5rem)] lg:h-[calc(100dvh-7rem)] min-h-[34rem] flex-col">
      <h1 className="mb-4 text-2xl">Slack</h1>
      <div className="grid min-h-0 flex-1 grid-cols-[15.5rem_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-xl border shadow-card">
        <Lateral current={vista ?? channelId} q={q} />
        {view}
      </div>
    </div>
  )
}
