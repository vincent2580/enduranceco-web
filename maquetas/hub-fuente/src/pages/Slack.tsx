import { useSearchParams } from 'react-router'
import { EmptyState, PageHeader } from '@/components/shared'
import { channelOf, myChannels } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { ChannelView } from './slack/ChannelView'
import { ListaCanales } from './slack/ListaCanales'
import { Menciones } from './slack/Menciones'
import { useWide } from './slack/util'

/** Escritorio: lista y canal a la vez. Móvil: primero la lista, luego el canal a pantalla completa. */
export default function Slack() {
  const { ds, me } = useHub()
  const wide = useWide()
  const [params] = useSearchParams()
  const mentions = params.get('filtro') === 'menciones'
  const channelId = params.get('canal') ?? (wide ? (myChannels(ds, me.id)[0]?.id ?? null) : null)
  const channel = channelOf(ds, channelId)
  const current = mentions ? 'menciones' : channelId

  const view = mentions ? (
    <Menciones className="h-full" />
  ) : channelId ? (
    <ChannelView channelId={channelId} highlightId={params.get('mensaje') ?? undefined} className="h-full" />
  ) : (
    <EmptyState title="No estás en ningún canal" text="Elige uno de la lista para leerlo." />
  )
  const header = <PageHeader title="Slack" text="Lee y escribe sin salir del Hub. Un mensaje se convierte en tarea con un clic." />

  if (!wide && (mentions || channel))
    return (
      <div className="-mx-4 -mt-6 -mb-28 h-[calc(100dvh-9.8125rem-env(safe-area-inset-bottom))] *:rounded-none *:border-x-0 *:border-t-0 *:shadow-none">
        <h1 className="sr-only">Slack{channel && !mentions ? `, canal ${channel.name}` : ''}</h1>
        {view}
      </div>
    )
  if (!wide)
    return (
      <>
        {header}
        <ListaCanales current={null} />
      </>
    )
  return (
    <div className="-mb-10 flex h-[calc(100dvh-7rem)] min-h-[34rem] flex-col">
      {header}
      <div className="grid min-h-0 flex-1 grid-cols-[14.5rem_minmax(0,1fr)] gap-4">
        <ListaCanales current={current} />
        {view}
      </div>
    </div>
  )
}
