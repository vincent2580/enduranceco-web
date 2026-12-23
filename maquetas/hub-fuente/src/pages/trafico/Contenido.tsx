import { Plus } from 'lucide-react'
import { Avatar } from '@/components/shared'
import { Button } from '@/components/ui'
import { FORMATS, MEDIA_IA, type Piece, type PieceStatus } from '@/data/trafico'
import { fmtDay } from '@/lib/format'
import type { Trafico } from '@/state/trafico'
import { NetList, STATUS, useOwners, type View } from './util'

const ORDER: PieceStatus[] = ['guion', 'montaje', 'revision', 'programada', 'publicada']

function Tarjeta({ p, t, open }: { p: Piece; t: Trafico; open: (id: string) => void }) {
  const owner = useOwners()[p.owner]
  const m = [...t.media, ...MEDIA_IA].find((x) => x.id === p.scenes[0].mediaId)
  return (
    <button type="button" onClick={() => open(p.id)} className="block w-full overflow-hidden rounded-xl border bg-card text-left shadow-card transition-colors hover:border-input">
      {p.status !== 'guion' && m && !m.video && <img src={m.src} alt="" loading="lazy" className="h-24 w-full object-cover" />}
      <span className="block p-3.5">
        <span className="block text-sm font-medium">{p.title}</span>
        <span className="mt-1 block text-[13px] text-muted-foreground">{p.date ? `${p.status === 'publicada' ? 'Publicada' : 'Sale'} ${fmtDay(p.date)}${p.status === 'publicada' ? '' : `, ${p.time}`}` : FORMATS[p.format].label}</span>
        <span className="mt-3 flex items-end justify-between gap-2"><NetList ids={p.nets} /><Avatar person={owner} size={22} /></span>
      </span>
    </button>
  )
}

/** Las piezas, por fase. */
export function Contenido({ t, go, open }: { t: Trafico; go: (v: View) => void; open: (id: string) => void }) {
  return (
    <div className="lg:-m-1 lg:overflow-x-auto lg:p-1">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:min-w-[60rem] lg:grid-cols-5 lg:gap-3">
        {ORDER.map((s) => {
          const list = t.pieces.filter((p) => p.status === s)
          return (
            <section key={s} aria-label={STATUS[s].label} className="min-w-0">
              <h2 className="mb-2.5 flex items-center gap-2 font-sans text-sm font-medium tracking-normal">{STATUS[s].label}<span className="tnum font-normal text-muted-foreground">{list.length}</span></h2>
              <div className="grid gap-3">
                {list.map((p) => <Tarjeta key={p.id} p={p} t={t} open={open} />)}
                {s === 'guion' && <Button variant="outline" className="border-dashed" onClick={() => go('ideas')}><Plus size={15} aria-hidden />Desde una idea</Button>}
                {!list.length && s !== 'guion' && <p className="rounded-xl border border-dashed px-3 py-5 text-center text-[13px] text-muted-foreground">Nada en esta fase</p>}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
