/** Lo que comparten todos los tableros: cambiar a lista, filtrar, ordenar, reorganizar columnas y arrastrar tarjetas.
 *  No sabe de clientes ni de leads: cada pantalla le da sus filas y sus columnas. Los colores salen de las variables --tb-*.
 *  Los CRM de la Bitácora usan una copia de este archivo (tools/crm_tableros/tablero.tsx): si lo cambias, cópialo allí. */
import { type DragEvent, type ReactNode, useEffect, useRef, useState } from 'react'

export interface Col<T> {
  id: string
  label: string
  /** lista: se elige entre los valores que hay. num y fecha (AAAA-MM-DD): desde y hasta. texto: contiene. */
  tipo: 'texto' | 'lista' | 'num' | 'fecha'
  valor: (r: T) => string | number | null | undefined
  /** Para una columna de lista con varios valores por fila (varias personas): se filtra por cualquiera de ellos. Solo en el Hub. */
  varios?: (r: T) => string[]
  /** Cómo se ve en la lista. Si falta, el valor tal cual. */
  ver?: (r: T) => ReactNode
  /** Orden propio de los valores, por ejemplo el de las fases. */
  orden?: string[]
  /** Columna de botones: sin orden ni filtro. Solo en el Hub. */
  acciones?: boolean
  /** Suma al pie de la lista. */
  suma?: (n: number) => string
  /** Unidad que se enseña junto al filtro. */
  unidad?: string
  min?: number
}
type Filtro = { texto?: string; lista?: string[]; de?: string; a?: string }
/** Un filtro ya hecho, a un clic. */
export interface Rapida<T> { id: string; label: string; test: (r: T) => boolean }
interface Estado { /** Vista rápida elegida. */ rapida?: string | null; vista: 'tablero' | 'lista'; filtros: Record<string, Filtro>; por: string | null; desc: boolean; cols: string[] }

const memoria = new Map<string, Estado>()
const norm = (s: unknown) => String(s ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const usado = (f?: Filtro) => !!f && !!(f.texto?.trim() || f.lista?.length || f.de || f.a)
const VACIO = 'Sin dato'

const Svg = ({ d, t = 15 }: { d: string; t?: number }) => <svg viewBox="0 0 24 24" width={t} height={t} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const I = {
  tablero: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z', lista: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', filtro: 'M3 5h18l-7 8.5V19l-4 2v-7.5z',
  orden: 'M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3', x: 'M6 6l12 12M18 6L6 18', sube: 'M12 19V5M6 11l6-6 6 6', baja: 'M12 5v14M6 13l6 6 6-6', izq: 'M15 5l-7 7 7 7', der: 'M9 5l7 7-7 7',
}

/** Panel que se abre bajo su botón, por encima de todo. Se cierra al pulsar fuera o con Escape. */
function Panel({ nombre, clase, boton, activo, children }: { nombre: string; clase: string; boton: ReactNode; activo?: boolean; children: ReactNode }) {
  const b = useRef<HTMLButtonElement>(null), p = useRef<HTMLDivElement>(null), antes = useRef(false)
  const [on, setOn] = useState(false)
  const sitio = () => {
    const e = p.current, r = b.current?.getBoundingClientRect()
    if (!e || !r) return
    const alto = Math.min(e.scrollHeight + 2, innerHeight * 0.7), arriba = r.bottom + 6 + alto > innerHeight - 8 && r.top > innerHeight - r.bottom
    e.style.left = `${Math.max(8, Math.min(r.left, innerWidth - e.offsetWidth - 8))}px`
    e.style.top = `${arriba ? Math.max(8, r.top - 6 - alto) : r.bottom + 6}px`
    e.style.maxHeight = `${arriba ? r.top - 14 : innerHeight - r.bottom - 14}px`
  }
  useEffect(() => {
    const e = p.current!
    const f = (x: Event) => setOn((x as ToggleEvent).newState === 'open')
    e.addEventListener('toggle', f)
    return () => e.removeEventListener('toggle', f)
  }, [])
  useEffect(() => {
    if (!on) return
    sitio()
    const cierra = (e: Event) => { if (!p.current?.contains(e.target as Node)) p.current?.hidePopover() }
    addEventListener('scroll', cierra, true); addEventListener('resize', cierra)
    return () => { removeEventListener('scroll', cierra, true); removeEventListener('resize', cierra) }
  }, [on])
  return (
    <>
      <button
        ref={b} type="button" className={clase} aria-label={nombre} title={nombre} aria-haspopup="dialog" aria-expanded={on} data-on={activo || undefined}
        onPointerDown={() => { antes.current = on }}
        onClick={(e) => { e.stopPropagation(); if (antes.current) antes.current = false; else p.current!.showPopover() }}
      >{boton}</button>
      <div ref={p} popover="auto" role="dialog" aria-label={nombre} className="tb-panel" onClick={(e) => e.stopPropagation()}>{on && children}</div>
    </>
  )
}

export function useTablero<T>({ id, filas, cols, guardar, soloLista, rapidas = [] }: { id: string; filas: T[]; cols: Col<T>[]; /** Vistas rápidas: solo salen las que tienen algo. */ rapidas?: Rapida<T>[]; /** Recuerda la vista, el orden y las columnas en este navegador. */ guardar?: boolean; soloLista?: boolean }) {
  const llave = `tablero:${id}`
  const [e, setE] = useState<Estado>(() => {
    const base: Estado = { vista: 'tablero', filtros: {}, por: null, desc: false, cols: [] }
    if (memoria.has(llave)) return memoria.get(llave)!
    if (guardar) try { return { ...base, ...JSON.parse(localStorage.getItem(llave) ?? '{}') } } catch { /* sin memoria */ }
    return base
  })
  const set = (p: Partial<Estado>) => setE((x) => {
    const n = { ...x, ...p }
    memoria.set(llave, n)
    if (guardar) try { localStorage.setItem(llave, JSON.stringify({ vista: n.vista, por: n.por, desc: n.desc, cols: n.cols })) } catch { /* sin memoria */ }
    return n
  })
  const pasa = (r: T, menos?: string) => cols.every((c) => {
    const f = e.filtros[c.id], v = c.valor(r)
    if (c.id === menos || !usado(f)) return true
    if (c.tipo === 'texto') return norm(v).includes(norm(f.texto!.trim()))
    if (c.tipo === 'lista') return (c.varios?.(r) ?? [String(v ?? VACIO)]).some((x) => f.lista!.includes(x))
    if (v === null || v === undefined || v === '') return false
    return c.tipo === 'num' ? (!f.de || Number(v) >= Number(f.de)) && (!f.a || Number(v) <= Number(f.a)) : (!f.de || String(v) >= f.de) && (!f.a || String(v) <= f.a)
  })
  const por = cols.find((c) => c.id === e.por)
  const orden = (a: T, b: T) => {
    const x = por!.valor(a), y = por!.valor(b)
    // Lo que no tiene dato va siempre al final.
    if (x === null || x === undefined || x === '') return y === null || y === undefined || y === '' ? 0 : 1
    if (y === null || y === undefined || y === '') return -1
    const n = por!.orden ? por!.orden.indexOf(String(x)) - por!.orden.indexOf(String(y)) : typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es', { numeric: true })
    return e.desc ? -n : n
  }
  const rapida = rapidas.find((x) => x.id === e.rapida)
  const visibles = filas.filter((r) => pasa(r) && (!rapida || rapida.test(r)))
  if (por) visibles.sort(orden)
  const enOrden = [...e.cols.map((x) => cols.find((c) => c.id === x)).filter((c): c is Col<T> => !!c), ...cols.filter((c) => !e.cols.includes(c.id))]
  return {
    vista: soloLista ? ('lista' as const) : e.vista, soloLista: !!soloLista, total: filas.length, filas: visibles, cols: enOrden, filtros: e.filtros, por: e.por, desc: e.desc,
    rapida: rapida?.id ?? null, rapidas: rapidas.map((x) => ({ id: x.id, label: x.label, n: filas.filter((r) => pasa(r) && x.test(r)).length })).filter((x) => x.n || x.id === rapida?.id),
    elige: (x: string) => set({ rapida: e.rapida === x ? null : x }),
    /** Valores que se pueden elegir en una columna, con cuántas filas tiene cada uno según los demás filtros. */
    valores(c: Col<T>) {
      const n = new Map<string, number>()
      for (const r of filas) for (const v of c.varios?.(r) ?? [String(c.valor(r) ?? VACIO)]) n.set(v, (n.get(v) ?? 0) + (pasa(r, c.id) ? 1 : 0))
      return [...n].sort(([a], [b]) => (c.orden ? c.orden.indexOf(a) - c.orden.indexOf(b) : a.localeCompare(b, 'es', { numeric: true })))
    },
    ver: (vista: Estado['vista'], filtros?: Record<string, Filtro>) => set({ vista, ...(filtros && { filtros }) }),
    filtra: (col: string, f: Filtro) => set({ filtros: { ...e.filtros, [col]: f } }),
    limpia: () => set({ filtros: {}, rapida: null }),
    ordena: (col: string | null, desc = false) => set({ por: col, desc }),
    /** Lleva una columna de la lista delante de otra, o un puesto a un lado. */
    coloca(col: string, a: string | -1 | 1) {
      const l = enOrden.map((c) => c.id), i = l.indexOf(col), j = typeof a === 'string' ? l.indexOf(a) : i + a
      if (i < 0 || j < 0 || j >= l.length || i === j) return
      l.splice(i, 1); l.splice(j, 0, col)
      set({ cols: l })
    },
  }
}
export type Tb<T> = ReturnType<typeof useTablero<T>>

function FiltroCol<T>({ tb, c }: { tb: Tb<T>; c: Col<T> }) {
  const f = tb.filtros[c.id] ?? {}
  if (c.tipo === 'texto') return <input type="search" className="tb-campo" aria-label={`${c.label} contiene`} placeholder="Contiene…" value={f.texto ?? ''} onChange={(e) => tb.filtra(c.id, { texto: e.target.value })} />
  if (c.tipo === 'lista') {
    const on = f.lista ?? []
    return (
      <div className="tb-opciones" role="group" aria-label={c.label}>
        {tb.valores(c).map(([v, n]) => (
          <label key={v}><input type="checkbox" checked={on.includes(v)} onChange={() => tb.filtra(c.id, { lista: on.includes(v) ? on.filter((x) => x !== v) : [...on, v] })} /><span>{v}</span><em>{n}</em></label>
        ))}
      </div>
    )
  }
  const tipo = c.tipo === 'num' ? 'number' : 'date'
  return (
    <div className="tb-entre">
      <label><span>Desde{c.unidad ? ` (${c.unidad})` : ''}</span><input type={tipo} className="tb-campo" value={f.de ?? ''} onChange={(e) => tb.filtra(c.id, { ...f, de: e.target.value })} /></label>
      <label><span>Hasta{c.unidad ? ` (${c.unidad})` : ''}</span><input type={tipo} className="tb-campo" value={f.a ?? ''} onChange={(e) => tb.filtra(c.id, { ...f, a: e.target.value })} /></label>
    </div>
  )
}
const resumen = (f: Filtro) => {
  const d = (s: string) => (/^\d{4}-/.test(s) ? s.split('-').reverse().join('/') : s)
  if (f.texto) return `«${f.texto.trim()}»`
  if (f.lista?.length) return f.lista.length > 2 ? `${f.lista.length} elegidos` : f.lista.join(', ')
  return f.de && f.a ? `${d(f.de)} a ${d(f.a)}` : f.de ? `desde ${d(f.de)}` : `hasta ${d(f.a!)}`
}

/** Encima del tablero o de la lista: vista, filtros y orden. */
export function BarraTablero<T>({ tb, children }: { tb: Tb<T>; children?: ReactNode }) {
  const activos = tb.cols.filter((c) => usado(tb.filtros[c.id]))
  const por = tb.cols.find((c) => c.id === tb.por)
  return (
    <div className="tb-barra">
      {!tb.soloLista && (
        <div className="tb-seg" role="group" aria-label="Vista">
          <button type="button" aria-pressed={tb.vista === 'tablero'} onClick={() => tb.ver('tablero')}><Svg d={I.tablero} />Tablero</button>
          <button type="button" aria-pressed={tb.vista === 'lista'} onClick={() => tb.ver('lista')}><Svg d={I.lista} />Lista</button>
        </div>
      )}
      <Panel nombre="Filtrar" clase="tb-bt" activo={activos.length > 0} boton={<><Svg d={I.filtro} />Filtrar{activos.length > 0 && <b>{activos.length}</b>}</>}>
        {tb.cols.filter((c) => !c.acciones).map((c, i) => <details key={c.id} open={i < 3 || usado(tb.filtros[c.id])}><summary>{c.label}{usado(tb.filtros[c.id]) && <i />}</summary><FiltroCol tb={tb} c={c} /></details>)}
      </Panel>
      <Panel nombre="Ordenar" clase="tb-bt" activo={!!por} boton={<><Svg d={por ? (tb.desc ? I.baja : I.sube) : I.orden} />{por ? por.label : 'Ordenar'}</>}>
        <div className="tb-menu">
          <button type="button" aria-pressed={!por} onClick={() => tb.ordena(null)}>Orden de partida</button>
          {tb.cols.filter((c) => !c.acciones).map((c) => <button key={c.id} type="button" aria-pressed={tb.por === c.id} onClick={() => tb.ordena(c.id, tb.por === c.id && !tb.desc)}>{c.label}{tb.por === c.id && <Svg d={tb.desc ? I.baja : I.sube} />}</button>)}
        </div>
      </Panel>
      {tb.rapidas.length > 0 && <span className="tb-rapidas" role="group" aria-label="Vistas rápidas">{tb.rapidas.map((x) => <button key={x.id} type="button" className="tb-rapida" aria-pressed={tb.rapida === x.id} onClick={() => tb.elige(x.id)}>{x.label}<em>{x.n}</em></button>)}</span>}
      {activos.map((c) => <button key={c.id} type="button" className="tb-chip" aria-label={`Quitar filtro: ${c.label}`} onClick={() => tb.filtra(c.id, {})}><span>{c.label}: {resumen(tb.filtros[c.id])}</span><Svg d={I.x} t={12} /></button>)}
      {activos.length > 1 && <button type="button" className="tb-quita" onClick={tb.limpia}>Quitar todos</button>}
      {children}
      <span className="tb-n" role="status">{tb.filas.length === tb.total ? tb.total : `${tb.filas.length} de ${tb.total}`}</span>
    </div>
  )
}

/** Vista de lista: se ordena y se filtra en cada cabecera, y las columnas se arrastran para cambiarlas de sitio. */
export function ListaTablero<T>({ tb, clave, abrir, nada = 'Nada que enseñar' }: { tb: Tb<T>; clave: (r: T) => string; abrir?: (r: T) => void; nada?: string }) {
  const [lleva, setLleva] = useState<string | null>(null)
  const [sobre, setSobre] = useState<string | null>(null)
  const sumas = tb.cols.some((c) => c.suma)
  return (
    <div className="tb-caja">
      <table className="tb-tabla">
        <thead>
          <tr>
            {tb.cols.map((c, i) => c.acciones ? <th key={c.id} scope="col"><span className="sr-only">{c.label}</span></th> : (
              <th
                key={c.id} scope="col" data-tipo={c.tipo} data-sobre={sobre === c.id && lleva !== c.id ? (tb.cols.findIndex((x) => x.id === lleva) < i ? 'der' : 'izq') : undefined} data-lleva={lleva === c.id || undefined}
                aria-sort={tb.por === c.id ? (tb.desc ? 'descending' : 'ascending') : undefined}
                draggable onDragStart={(e) => { e.dataTransfer.setData('text/x-columna', c.id); e.dataTransfer.effectAllowed = 'move'; setLleva(c.id) }}
                onDragOver={(e) => { if (lleva) { e.preventDefault(); setSobre(c.id) } }}
                onDrop={(e) => { e.preventDefault(); if (lleva) tb.coloca(lleva, c.id); setLleva(null); setSobre(null) }}
                onDragEnd={() => { setLleva(null); setSobre(null) }}
              >
                <span>
                  <button type="button" className="tb-cab" title="Ordenar. Arrastra para cambiar la columna de sitio" onClick={() => (tb.por !== c.id ? tb.ordena(c.id) : tb.desc ? tb.ordena(null) : tb.ordena(c.id, true))}>{c.label}<Svg d={tb.por === c.id ? (tb.desc ? I.baja : I.sube) : I.orden} t={12} /></button>
                  <Panel nombre={`Filtrar por ${c.label.toLowerCase()}`} clase="tb-fil" activo={usado(tb.filtros[c.id])} boton={<Svg d={I.filtro} t={12} />}>
                    <p className="tb-tit">{c.label}</p>
                    <FiltroCol tb={tb} c={c} />
                    <div className="tb-pie">
                      <button type="button" disabled={i === 0} aria-label="Mover la columna a la izquierda" title="Mover a la izquierda" onClick={() => tb.coloca(c.id, -1)}><Svg d={I.izq} /></button>
                      <button type="button" disabled={i === tb.cols.length - 1} aria-label="Mover la columna a la derecha" title="Mover a la derecha" onClick={() => tb.coloca(c.id, 1)}><Svg d={I.der} /></button>
                      <button type="button" disabled={!usado(tb.filtros[c.id])} onClick={() => tb.filtra(c.id, {})}>Quitar filtro</button>
                    </div>
                  </Panel>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tb.filas.map((r) => (
            <tr key={clave(r)} data-fila={clave(r)} data-abre={!!abrir || undefined} onClick={(e) => { if (abrir && !(e.target as HTMLElement).closest('a,button,select,input,label')) abrir(r) }}>
              {tb.cols.map((c) => { const v = c.ver ? c.ver(r) : c.valor(r); return <td key={c.id} data-tipo={c.tipo} data-l={c.label}>{v === null || v === undefined || v === '' ? <span className="tb-nada">—</span> : v}</td> })}
            </tr>
          ))}
        </tbody>
        {sumas && tb.filas.length > 1 && <tfoot><tr>{tb.cols.map((c, i) => <td key={c.id} data-tipo={c.tipo} data-l={c.label}>{c.suma ? c.suma(tb.filas.reduce((n, r) => n + Number(c.valor(r) ?? 0), 0)) : i === 0 ? 'Total' : ''}</td>)}</tr></tfoot>}
      </table>
      {tb.filas.length === 0 && <p className="tb-vacio">{tb.total ? <>Nada con estos filtros. <button type="button" onClick={tb.limpia}>Quitar filtros</button></> : nada}</p>}
    </div>
  )
}

/** Cambiar de fase desde la lista (y desde la tarjeta, sin arrastrar). */
export const FaseTablero = ({ valor, fases, nombre, mover, nuevo }: { valor: string; fases: { id: string; label: string }[]; nombre: string; mover: (fase: string) => void; /** En verde. Solo en el Hub. */ nuevo?: boolean }) => (
  <select className="tb-fase" data-nuevo={nuevo || undefined} aria-label={`Fase de ${nombre}`} value={valor} onChange={(e) => mover(e.target.value)}>{fases.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
)

/** Arrastrar tarjetas entre columnas: la tarjeta se aclara, la columna de destino se resalta y, al soltar, la tarjeta se marca un momento. */
export function useArrastre(mover: (id: string, fase: string) => void) {
  const [lleva, setLleva] = useState<string | null>(null)
  const [sobre, setSobre] = useState<string | null>(null)
  const [recien, setRecien] = useState<string | null>(null)
  useEffect(() => { if (!recien) return; const t = setTimeout(() => setRecien(null), 1400); return () => clearTimeout(t) }, [recien])
  const fin = () => { setLleva(null); setSobre(null) }
  const encima = (fase: string) => (e: DragEvent<HTMLElement>) => { if (!lleva) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setSobre(fase) }
  return {
    lleva,
    tarjeta: (id: string) => ({
      draggable: true, 'data-tb-tarjeta': id, 'data-tb-lleva': lleva === id || undefined, 'data-tb-recien': recien === id || undefined,
      onDragStart: (e: DragEvent<HTMLElement>) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setDragImage(e.currentTarget, e.clientX - r.left, e.clientY - r.top)
        // Después de la foto que hace el navegador, para que la tarjeta que se lleva se vea entera.
        setTimeout(() => setLleva(id))
      },
      onDragEnd: fin,
    }),
    columna: (fase: string) => ({
      'data-tb-columna': fase, 'data-tb-sobre': (lleva && sobre === fase) || undefined,
      onDragEnter: encima(fase), onDragOver: encima(fase),
      onDragLeave: (e: DragEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX <= r.left || e.clientX >= r.right || e.clientY <= r.top || e.clientY >= r.bottom) setSobre((x) => (x === fase ? null : x)) },
      onDrop: (e: DragEvent<HTMLElement>) => { const id = lleva; if (!id) return; e.preventDefault(); fin(); setRecien(id); mover(id, fase) },
    }),
  }
}
