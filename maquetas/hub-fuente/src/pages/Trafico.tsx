import { IA } from '@/nombre-asistente'
import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/shared'
import { Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { useTrafico } from '@/state/trafico'
import { Calendario } from './trafico/Calendario'
import { Contactos } from './trafico/Contactos'
import { Contenido } from './trafico/Contenido'
import { Ebook } from './trafico/Ebook'
import { Editor } from './trafico/Editor'
import { Flujo } from './trafico/Flujo'
import { Ideas } from './trafico/Ideas'
import { Panel } from './trafico/Panel'
import type { View } from './trafico/util'

const VIEWS: { id: View; label: string }[] = [
  { id: 'panel', label: 'Panel' },
  { id: 'ideas', label: 'Ideas' },
  { id: 'contenido', label: 'Contenido' },
  { id: 'calendario', label: 'Calendario' },
  { id: 'ebook', label: 'Ebook' },
  { id: 'flujo', label: 'Flujo' },
  { id: 'contactos', label: 'Contactos' },
]

/** De una idea a un contacto: temas, guiones, montaje, calendario, ebook y quién lo ha descargado. */
export default function Trafico() {
  const t = useTrafico()
  const [params, setParams] = useSearchParams()
  const view = VIEWS.find((v) => v.id === params.get('vista'))?.id ?? 'panel'
  const piece = t.pieces.find((p) => p.id === params.get('pieza'))
  const go = (v: View) => setParams(v === 'panel' ? {} : { vista: v })
  const open = (id: string) => {
    setParams({ vista: view === 'panel' || view === 'ideas' ? 'contenido' : view, pieza: id })
    scrollTo(0, 0)
  }
  if (piece) return <Editor key={piece.id} piece={piece} t={t} onClose={() => go(view)} />
  return (
    <>
      <PageHeader title="Tráfico" text={`De una idea a un contacto. ${IA.El} busca temas y prepara borradores; vosotros decidís qué se publica.`} />
      <Tabs value={view} onValueChange={(v) => go(v as View)}>
        <TabsList>{VIEWS.map((v) => <Tab key={v.id} value={v.id}>{v.label}</Tab>)}</TabsList>
        <TabPanel value="panel"><Panel t={t} go={go} open={open} /></TabPanel>
        <TabPanel value="ideas"><Ideas t={t} open={open} /></TabPanel>
        <TabPanel value="contenido"><Contenido t={t} go={go} open={open} /></TabPanel>
        <TabPanel value="calendario"><Calendario t={t} open={open} /></TabPanel>
        <TabPanel value="ebook"><Ebook t={t} go={go} /></TabPanel>
        <TabPanel value="flujo"><Flujo t={t} go={go} /></TabPanel>
        <TabPanel value="contactos"><Contactos t={t} /></TabPanel>
      </Tabs>
    </>
  )
}
