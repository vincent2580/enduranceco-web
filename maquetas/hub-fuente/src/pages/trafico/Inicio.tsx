import { IA } from '@/nombre-asistente'
import { useSearchParams } from 'react-router'
import { Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { type Interest, INTERESTS } from '@/data/trafico'
import { useTrafico } from '@/state/trafico'
import { Calendario } from './Calendario'
import { Contenido } from './Contenido'
import { Editor } from './Editor'
import { Flujo } from './Flujo'
import { Formularios } from './Formularios'
import { Ideas } from './Ideas'
import { Ofertas } from '../ofertas/Panel'
import { Cabecera } from './piezas'
import type { View } from './util'

const VIEWS: { id: View; label: string }[] = [
  { id: 'ideas', label: 'Ideas' },
  { id: 'piezas', label: 'Piezas' },
  { id: 'calendario', label: 'Calendario' },
  { id: 'formularios', label: 'Formularios' },
  { id: 'flujo', label: 'Flujo' },
  { id: 'ofertas', label: 'Ofertas' },
]

/** De una idea a un lead: qué se publica, a qué formulario lleva y qué correos recibe quien lo rellena. */
export function ContenidoTrafico() {
  const t = useTrafico()
  const [params, setParams] = useSearchParams()
  const view = VIEWS.find((v) => v.id === params.get('vista'))?.id ?? 'ideas'
  const piece = t.pieces.find((p) => p.id === params.get('pieza'))
  const form = t.forms.find((f) => f.id === params.get('formulario')) ?? t.forms[0]
  const interest = (params.get('interes') ?? '') in INTERESTS ? (params.get('interes') as Interest) : 'vender'
  const go = (v: View, formId?: string) => setParams({ vista: v, ...(formId ? { formulario: formId } : v === 'formularios' || v === 'flujo' ? { formulario: form.id } : {}) })
  const open = (id: string) => { setParams({ vista: 'piezas', pieza: id }); scrollTo(0, 0) }
  return (
    <>
      {piece ? <Cabecera title="Contenido" /> : <Cabecera title="Contenido" text={`Qué se publica y qué pasa cuando alguien rellena un formulario. ${IA.El} prepara borradores; vosotros decidís qué sale.`} />}
      <Tabs value={view} onValueChange={() => {}}>
        <TabsList>{VIEWS.map((v) => <Tab key={v.id} value={v.id} onClick={() => go(v.id)}>{v.label}</Tab>)}</TabsList>
        <TabPanel value="ideas"><Ideas t={t} open={open} /></TabPanel>
        <TabPanel value="piezas">{piece ? <Editor key={piece.id} piece={piece} t={t} /> : <Contenido t={t} go={go} open={open} />}</TabPanel>
        <TabPanel value="calendario"><Calendario t={t} open={open} /></TabPanel>
        <TabPanel value="formularios"><Formularios t={t} form={form} go={go} /></TabPanel>
        <TabPanel value="ofertas"><Ofertas /></TabPanel>
        <TabPanel value="flujo"><Flujo key={`${form.id} ${params.get('paso') ?? ''} ${interest}`} t={t} form={form} go={go} interes={interest} paso={params.get('paso') ?? undefined} /></TabPanel>
      </Tabs>
    </>
  )
}
