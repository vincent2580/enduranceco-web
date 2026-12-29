/** Ver un documento sin salir de la pantalla. Los de la demo se escriben con los datos de la ficha; los que subes se ven de verdad. */
import { Download, FileText } from 'lucide-react'
import { createContext, type ReactNode, useContext, useState } from 'react'
import type { Dataset, Org } from '@/data/types'
import type { OrgDoc } from '@/data/ficha'
import { servicio } from '@/data/servicios'
import { capital, fmtDate, fmtMoney } from '@/lib/format'
import { personOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { toast } from './toast'
import { Button } from './ui'
import { Ventana } from './ventana'

export type Documento = Omit<OrgDoc, 'id' | 'kind'> & { kind?: string; orgId?: string | null; projectId?: string }
const Ctx = createContext<(d: Documento) => void>(() => {})
/** `ver(documento)` abre la ventana desde cualquier sitio, también desde un correo. */
export const useDocumento = () => useContext(Ctx)

export function Documentos({ children }: { children: ReactNode }) {
  const [d, setD] = useState<Documento | null>(null)
  return <Ctx.Provider value={setD}>{children}{d && <Visor d={d} onClose={() => setD(null)} />}</Ctx.Provider>
}

interface Hoja { title: string; sub?: string; rows?: [string, string][]; table?: string[][]; list?: string[]; text?: string[]; sign?: string[]; slide?: boolean }
function hojas(ds: Dataset, d: Documento, empresa: string): Hoja[] {
  const org: Org | undefined = ds.orgs.find((o) => o.id === d.orgId), name = d.title.replace(/^(Contrato|Propuesta|Formulario|Ebook): /, ''), kind = (d.kind ?? '').toLowerCase()
  const p = ds.projects.find((x) => x.id === d.projectId) ?? ds.projects.find((x) => x.orgId === d.orgId && kind.includes(x.name.toLowerCase())) ?? ds.projects.find((x) => x.orgId === d.orgId)
  const cliente: [string, string][] = org ? [['Cliente', org.name]] : []
  if (d.title.startsWith('Contrato')) {
    const k = ds.contracts.find((x) => x.orgId === d.orgId && x.title === name)
    return [
      { title: 'Contrato de servicios', sub: name, rows: [...cliente, ['Proveedor', empresa], ...(k ? [['Importe máximo', `${fmtMoney(k.ceiling)} sin IVA`], ['Empieza', fmtDate(k.start)], ['Acaba', fmtDate(k.end)]] as [string, string][] : [])], text: ['Primera. El proveedor presta el servicio descrito, con las fechas acordadas entre las dos partes.', 'Segunda. Se factura por partes y cada factura se paga en 15 días.', 'Tercera. Lo que se comparta durante el trabajo es confidencial.', 'Cuarta. Cualquiera de las partes puede cambiar una fecha avisando con siete días.'] },
      { title: 'Firmas', text: ['Las dos partes aceptan lo anterior.'], sign: [org?.name ?? 'Cliente', empresa] },
    ]
  }
  if (d.title.startsWith('Propuesta')) {
    const x = ds.deals.find((y) => y.orgId === d.orgId && y.title === name)
    return [{ title: name, sub: `Propuesta para ${org?.name ?? 'el cliente'}`, rows: x ? [['Servicio', servicio(x.service)], ['Importe', `${fmtMoney(x.value)} sin IVA`], ['Válida hasta', fmtDate(x.closeDate)]] : cliente, list: ['Una reunión para acordar los objetivos.', 'El trabajo con el equipo, con ejemplos de su sector.', 'Un resumen final con lo que ha cambiado.'], sign: [org?.name ?? 'Cliente', empresa] }]
  }
  if (d.title.startsWith('Formulario')) return [{ title: d.title, sub: org?.name, list: (d.kind ?? '').split(', ').filter(Boolean) }]
  if (d.title.startsWith('Ebook')) return [{ title: name, sub: empresa, slide: true, text: ['Un ebook corto, gratis y con ejemplos de calle.'] }, { title: 'Qué hay dentro', list: ['Antes de la primera llamada', 'Los primeros diez segundos', 'Preguntar antes de presentar', 'Cuando dicen «es caro»', 'Pedir una fecha y cerrar'] }]
  if (!p) return [{ title: d.title, rows: [...cliente, ['Añadido', fmtDate(d.at)]], text: ['Documento de la ficha.'] }]
  const s = p.startHere
  if (/^hoja/.test(kind)) return [{ title: d.title, sub: p.name, table: [['Tarea', 'Responsable', 'Para', 'Estado'], ...ds.tasks.filter((t) => t.projectId === p.id).slice(0, 14).map((t) => [t.title, personOf(ds, t.assigneeId)?.name ?? '', t.due ? fmtDate(t.due) : '—', t.status === 'done' ? 'Hecha' : t.status === 'doing' ? 'En curso' : 'Por hacer'])] }]
  if (/^presentaci/.test(kind)) return [{ title: d.title, sub: p.name, slide: true }, { title: 'Para qué estamos aquí', slide: true, text: [s.purpose] }, { title: 'Qué sigue', slide: true, list: s.nextSteps }]
  if (/^acta/.test(kind)) return [{ title: d.title, sub: `${p.name}, ${fmtDate(d.at)}`, rows: [['Asisten', s.people.map((x) => personOf(ds, x.personId)?.name).join(', ')]], list: s.decisions.map((x) => x.text), text: s.nextSteps.length ? [`Siguiente paso: ${s.nextSteps[0]}.`] : [] }]
  return [
    { title: d.title, sub: p.name, rows: [...cliente, ['Actualizado', fmtDate(d.at)]], text: [s.purpose, p.healthNote] },
    { title: 'Los pasos', list: s.nextSteps },
    ...(s.decisions.length ? [{ title: 'Lo decidido', table: [['Fecha', 'Decisión'], ...s.decisions.map((x) => [fmtDate(x.date), x.text])] }] : []),
  ]
}

function Visor({ d, onClose }: { d: Documento; onClose: () => void }) {
  const { ds, skin } = useHub()
  const pages = d.url ? [] : hojas(ds, d, skin.company), pdf = d.mime === 'application/pdf', imagen = d.mime?.startsWith('image/')
  const bajar = d.url
    ? <Button asChild variant="outline" size="sm"><a href={d.url} download={d.title}><Download size={14} aria-hidden /><span className="max-sm:sr-only">Descargar</span></a></Button>
    : <Button variant="outline" size="sm" onClick={() => toast('Descarga simulada', { detail: d.title })}><Download size={14} aria-hidden /><span className="max-sm:sr-only">Descargar</span></Button>
  return (
    <Ventana encima icon={<FileText size={17} aria-hidden />} title={d.title} sub={[d.kind && capital(d.kind), fmtDate(d.at), d.byId && personOf(ds, d.byId)?.name].filter(Boolean).join(' · ')} actions={bajar} onClose={onClose}>
      <div data-visor className="grid min-h-0 flex-1 justify-items-center gap-4 overflow-y-auto bg-border/70 px-4 py-5 max-sm:px-3">
        {imagen && <img src={d.url} alt={d.title} className="max-w-full self-start rounded-md bg-white shadow-lg" />}
        {pdf && <iframe src={d.url} title={d.title} className="h-[75dvh] w-full rounded-md border-0 bg-white" />}
        {d.url && !imagen && !pdf && <p className="py-16 text-sm text-soft">Este tipo de archivo no se puede ver aquí. Descárgalo para abrirlo.</p>}
        {pages.map((h, i) => (
          <article key={i} data-hoja className={`flex w-full max-w-[39rem] flex-col gap-4 bg-white text-sm leading-relaxed text-[#1b2333] shadow-lg ${h.slide ? 'min-h-[21rem] justify-center px-12 py-10 max-sm:px-6' : 'min-h-[48rem] px-14 pt-13 pb-7 max-sm:min-h-[30rem] max-sm:px-6 max-sm:pt-8'}`}>
            <div><h3 className={h.slide ? 'text-3xl leading-tight' : 'text-[22px] leading-tight'}>{h.title}</h3>{h.sub && <p className="mt-1 text-[#5a6479]">{h.sub}</p>}</div>
            {h.rows && <dl className="border-t border-[#d9dee7]">{h.rows.map(([a, b]) => <div key={a} className="flex justify-between gap-5 border-b border-[#e8ebf1] py-2"><dt className="text-[#5a6479]">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>)}</dl>}
            {h.table && <table className="tnum w-full"><thead><tr className="text-left text-[12.5px] text-[#5a6479]">{h.table[0].map((x) => <th key={x} className="border-b border-[#d9dee7] py-2 pr-3 font-medium">{x}</th>)}</tr></thead><tbody>{h.table.slice(1).map((r, k) => <tr key={k} className="align-top">{r.map((x, j) => <td key={j} className="border-b border-[#e8ebf1] py-2 pr-3">{x}</td>)}</tr>)}</tbody></table>}
            {h.list && <ol className="list-decimal space-y-2 pl-5">{h.list.map((x) => <li key={x}>{x}</li>)}</ol>}
            {h.text?.map((x) => <p key={x}>{x}</p>)}
            {h.sign && <div className="mt-20 grid grid-cols-2 gap-10">{h.sign.map((x) => <span key={x} className="border-t border-[#8a93a5] pt-2 text-[13px]">{x}</span>)}</div>}
            <footer className={`flex justify-between gap-4 pt-4 text-[11.5px] text-[#6b7487] ${h.slide ? '' : 'mt-auto'}`}><span>Documento de ejemplo, con datos inventados</span><span className="tnum">{i + 1} / {pages.length}</span></footer>
          </article>
        ))}
      </div>
    </Ventana>
  )
}
