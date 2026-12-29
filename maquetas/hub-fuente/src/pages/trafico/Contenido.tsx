import { Plus } from 'lucide-react'
import type { HTMLAttributes } from 'react'
import { ServicioChip } from '@/components/servicio'
import { servicio } from '@/data/servicios'
import { Avatar, PersonChip } from '@/components/shared'
import { BarraTablero, type Col, FaseTablero, ListaTablero, useArrastre, useTablero } from '@/components/tablero'
import { toast } from '@/components/toast'
import { Button } from '@/components/ui'
import { FORMATS, MEDIA_IA, netOf, type Piece, type PieceStatus } from '@/data/trafico'
import { fmtDay } from '@/lib/format'
import type { Trafico } from '@/state/trafico'
import { NetList, STATUS, useOwners, type View } from './util'

const ORDER: PieceStatus[] = ['guion', 'montaje', 'revision', 'programada', 'publicada']

function Tarjeta({ p, t, open, arrastre }: { p: Piece; t: Trafico; open: (id: string) => void; arrastre?: HTMLAttributes<HTMLButtonElement> }) {
  const owner = useOwners()[p.owner]
  const m = [...t.media, ...MEDIA_IA].find((x) => x.id === p.scenes[0].mediaId)
  return (
    <button type="button" {...arrastre} onClick={() => open(p.id)} className="block w-full overflow-hidden rounded-xl border bg-card text-left shadow-card transition-colors hover:border-input">
      {p.status !== 'guion' && m && !m.video && <img src={m.src} alt="" loading="lazy" draggable={false} className="h-24 w-full object-cover" />}
      <span className="block p-3.5">
        <span className="block text-sm font-medium">{p.title}</span>
        <span className="mt-1 block text-[13px] text-muted-foreground">{p.date ? `${p.status === 'publicada' ? 'Publicada' : 'Sale'} ${fmtDay(p.date)}${p.status === 'publicada' ? '' : `, ${p.time}`}` : FORMATS[p.format].label}</span>
        <ServicioChip id={p.offer ?? 'ebook'} className="mt-2" /><span className="mt-3 flex items-end justify-between gap-2"><NetList ids={p.nets} /><Avatar person={owner} size={22} /></span>
      </span>
    </button>
  )
}

/** Las piezas, por fase. */
export function Contenido({ t, go, open }: { t: Trafico; go: (v: View) => void; open: (id: string) => void }) {
  const owners = useOwners()
  /** Hasta «Por aprobar» se mueve sin más. Aprobar pide día y hora, así que se hace en la pieza. */
  const move = (p: Piece, s: PieceStatus) => {
    if (p.status === s) return
    if (p.status === 'publicada') return toast('Ya está publicada', { detail: 'No se puede cambiar de fase.' })
    if (s === 'publicada') return toast('Se publica sola', { detail: 'Cuando llega el día y la hora de una pieza programada.' })
    if (s === 'programada') { open(p.id); return toast('Elige día y hora', { detail: 'Al aprobarla queda programada.' }) }
    t.updatePiece(p.id, { status: s, ...(p.status === 'programada' ? { date: null } : {}) }, { text: `Pieza en «${STATUS[s].label}»`, detail: p.title })
  }
  const arrastre = useArrastre((id, s) => move(t.pieces.find((p) => p.id === id)!, s as PieceStatus))
  const cols: Col<Piece>[] = [
    { id: 'pieza', label: 'Pieza', tipo: 'texto', valor: (p) => p.title, ver: (p) => <button type="button" onClick={() => open(p.id)} className="text-left font-medium hover:text-primary hover:underline">{p.title}</button> },
    { id: 'fase', label: 'Fase', tipo: 'lista', valor: (p) => STATUS[p.status].label, orden: ORDER.map((s) => STATUS[s].label), ver: (p) => (p.status === 'publicada' ? STATUS[p.status].label : <FaseTablero valor={p.status} fases={ORDER.slice(0, 4).map((id) => ({ id, label: STATUS[id].label }))} nombre={p.title} mover={(s) => move(p, s as PieceStatus)} />) },
    { id: 'formato', label: 'Formato', tipo: 'lista', valor: (p) => FORMATS[p.format].label },
    { id: 'oferta', label: 'Lleva a', tipo: 'lista', valor: (p) => servicio(p.offer ?? 'ebook'), ver: (p) => <ServicioChip id={p.offer ?? 'ebook'} /> },
    { id: 'redes', label: 'Redes', tipo: 'texto', valor: (p) => p.nets.map((n) => netOf(n).name).join(', '), ver: (p) => <NetList ids={p.nets} /> },
    { id: 'fecha', label: 'Sale', tipo: 'fecha', valor: (p) => p.date, ver: (p) => (p.date ? `${fmtDay(p.date)}, ${p.time}` : '') },
    { id: 'responsable', label: 'Responsable', tipo: 'lista', valor: (p) => owners[p.owner].name, ver: (p) => <PersonChip id={owners[p.owner].id} /> },
  ]
  const tb = useTablero({ id: 'contenido', filas: t.pieces, cols })
  if (tb.vista === 'lista') return <><BarraTablero tb={tb} /><ListaTablero tb={tb} clave={(p) => p.id} abrir={(p) => open(p.id)} /></>
  return (
    <>
    <BarraTablero tb={tb} />
    <div className="lg:-m-1 lg:overflow-x-auto lg:p-1">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:min-w-[60rem] lg:grid-cols-5 lg:gap-3">
        {ORDER.map((s) => {
          const list = tb.filas.filter((p) => p.status === s)
          return (
            <section key={s} aria-label={STATUS[s].label} {...arrastre.columna(s)} className="min-w-0 rounded-xl bg-foreground/[0.045] p-2">
              <h2 className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 font-sans text-sm font-medium tracking-normal">{STATUS[s].label}<span className="tnum font-normal text-muted-foreground">{list.length}</span></h2>
              <div className="grid gap-3">
                {list.map((p) => <Tarjeta key={p.id} p={p} t={t} open={open} arrastre={p.status === 'publicada' ? undefined : arrastre.tarjeta(p.id)} />)}
                {s === 'guion' && <Button variant="outline" className="border-dashed" onClick={() => go('ideas')}><Plus size={15} aria-hidden />Desde una idea</Button>}
                {!list.length && s !== 'guion' && <p className="rounded-xl border border-dashed border-input px-3 py-5 text-center text-[13px] text-muted-foreground">Nada en esta fase</p>}
              </div>
            </section>
          )
        })}
      </div>
    </div>
    </>
  )
}
