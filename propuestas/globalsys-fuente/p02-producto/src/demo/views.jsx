import { Fragment, useEffect, useMemo, useState } from 'react'
import { Check, ChevronRight, FileImage, FileText, Search, Send, X } from 'lucide-react'
import { C, Estado, Icon, byId, useStore } from '../lib.jsx'

const D = C.demo
const POL = byId(D.polizas)
const usd = (s) => s.replace('USD ', '')
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const Sub = ({ children, className = '' }) => <h3 className={`text-[18px] ${className}`}>{children}</h3>
const Note = ({ children, className = '' }) => <p className={`text-[12px] leading-snug text-muted ${className}`}>{children}</p>

function SearchBox({ value, onChange, label, width = '@2xl:w-[230px]' }) {
  return (
    <label className={`relative block min-w-0 @2xl:shrink-0 ${width}`}>
      <span className="sr-only">{label}</span>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label}
        className="h-11 w-full rounded-[6px] border border-indigo-300 bg-white pl-9 pr-2 text-[16px] placeholder:text-muted @4xl:h-9 @4xl:text-[13px]" />
    </label>
  )
}
function Chips({ items, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="relative flex min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none]">
      {items.map((i) => (
        <button key={i.id} type="button" aria-pressed={value === i.id} onClick={() => onChange(i.id)}
          className={`min-h-11 shrink-0 rounded-[6px] border px-3 text-[13px] font-medium @4xl:min-h-9 ${value === i.id ? 'border-indigo bg-indigo text-white' : 'border-line bg-white text-ink hover:border-indigo-300'}`}>{i.nombre}</button>
      ))}
    </div>
  )
}

/* ---------- Cartera ---------- */
function Kpis({ onTab }) {
  const to = { 'por-vencer': 'renovaciones', pendiente: 'cobros', comisiones: 'cobros', siniestros: 'siniestros' }
  return (
    <ul className="grid grid-cols-2 border-b border-line pb-3 @2xl:grid-cols-3 @4xl:grid-cols-5 @4xl:pb-4">
      {D.kpis.map((k, i) => {
        const body = (
          <>
            <span className="block font-display text-[26px] font-bold leading-none tabular-nums @4xl:text-[28px]" style={{ color: k.color_var ? `var(${k.color_var}-text)` : 'var(--gs-indigo)' }}>{k.valor_label}</span>
            <span className="mt-1 block text-[12px] leading-snug text-muted">{k.etiqueta}</span>
          </>
        )
        return (
          <li key={k.id} className={`py-1.5 @4xl:py-0 ${i ? '@4xl:border-l @4xl:border-line @4xl:pl-4' : ''}`}>
            {to[k.id] ? <button type="button" onClick={() => onTab(to[k.id])} className="block w-full rounded-[4px] text-left hover:underline">{body}</button> : body}
          </li>
        )
      })}
    </ul>
  )
}
function Bars({ rows, color }) {
  const max = Math.max(...rows.map((r) => r.polizas))
  return (
    <ul className="mt-2 space-y-2">
      {rows.map((r) => (
        <li key={r.id} className="text-[13px]">
          <span className="flex justify-between gap-2"><span>{r.nombre}</span><b className="font-semibold tabular-nums">{r.polizas}</b></span>
          <span className="mt-1 block h-2 rounded-[2px] bg-lilac"><span className="block h-full rounded-[2px]" style={{ width: `${(r.polizas / max) * 100}%`, background: color }} /></span>
        </li>
      ))}
    </ul>
  )
}
function Ficha({ p, onClose, onTab }) {
  const docs = D.documentos.filter((d) => d.cliente === p.cliente)
  const sin = D.siniestros.filter((s) => s.cliente === p.cliente)
  const rows = [['Ramo', p.ramo_label], ['Aseguradora', p.aseguradora_label], ['Vence', p.vence_label], ['Prima', p.prima_label], ['Comisión', `${p.comision_label} (${p.comision_pct} %)`], ['Ejecutivo', p.ejecutivo]]
  const row = 'flex min-h-9 w-full items-center gap-2 text-left font-medium text-violet hover:underline'
  return (
    <div className="view-in rounded-[8px] bg-lilac p-4">
      <div className="flex items-start justify-between gap-2">
        <div><Sub className="text-[20px]">{p.cliente}</Sub><p className="mt-0.5 text-[13px] text-muted">{p.numero}</p></div>
        <button type="button" onClick={onClose} aria-label="Cerrar la ficha" className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-[6px] hover:bg-violet-100"><X size={18} /></button>
      </div>
      <p className="mt-1.5"><Estado v={p.estado_var}>{p.dias_label}</Estado></p>
      <dl className="mt-3 text-[13px]">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-t border-indigo-100 py-1.5"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
      </dl>
      {(docs.length > 0 || sin.length > 0) && (
        <ul className="border-t border-indigo-100 pt-1 text-[13px]">
          {docs.map((d) => <li key={d.id}><button type="button" onClick={() => onTab('documentos')} className={row}><FileText size={16} className="shrink-0" aria-hidden="true" />{d.nombre}</button></li>)}
          {sin.map((s) => <li key={s.id}><button type="button" onClick={() => onTab('siniestros')} className={row}><Icon name="shield-alert" size={16} />{s.tipo}: {s.etapa_label.toLowerCase()}</button></li>)}
        </ul>
      )}
      {p.estado === 'por-vencer' && <button type="button" className="ui-btn mt-2 w-full" onClick={() => onTab('renovaciones', p.id)}>Ir a su renovación</button>}
    </div>
  )
}
export function Cartera({ onTab, focus }) {
  const [q, setQ] = useState('')
  const [ramo, setRamo] = useState('todos')
  const [sel, setSel] = useState(focus || null)
  const [all, setAll] = useState(false)
  useEffect(() => { setSel(focus || null) }, [focus])
  const rows = useMemo(() => D.polizas.filter((p) => (ramo === 'todos' || p.ramo === ramo)
    && (!q || fold(p.cliente + p.numero + p.aseguradora_label).includes(fold(q)))), [q, ramo])
  const p = sel && POL[sel]
  return (
    <>
      <Kpis onTab={onTab} />
      <div className="mt-4 grid flex-1 gap-6 @4xl:grid-cols-[minmax(0,1fr)_256px]">
        <div className="min-w-0">
          <div className="flex flex-col gap-2 @2xl:flex-row">
            <SearchBox value={q} onChange={setQ} label="Buscar cliente o póliza" />
            <Chips label="Filtrar por ramo" value={ramo} onChange={setRamo} items={[{ id: 'todos', nombre: 'Todos' }, ...D.ramos]} />
          </div>
          <table className="mt-3 w-full border-collapse text-[13px]">
            <caption className="sr-only">Pólizas de la cartera de demostración</caption>
            <thead>
              <tr className="border-b border-indigo-200 text-left text-[12px] text-muted">
                <th className="py-1.5 pr-2 font-medium">Cliente</th>
                <th className="hidden py-1.5 pr-2 font-medium @2xl:table-cell">Ramo</th>
                <th className="hidden py-1.5 pr-2 font-medium @5xl:table-cell">Aseguradora</th>
                <th className="hidden py-1.5 pr-2 font-medium @2xl:table-cell">Vence</th>
                <th className="hidden py-1.5 pr-4 text-right font-medium @2xl:table-cell">Prima (USD)</th>
                <th className="py-1.5 text-right font-medium @2xl:text-left">Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const on = sel === r.id
                return (
                  <Fragment key={r.id}>
                    <tr onClick={() => setSel(on ? null : r.id)} className={`cursor-pointer border-b border-line ${on ? 'bg-violet-100' : 'hover:bg-lilac'} ${!all && i > 4 ? 'hidden @4xl:table-row' : ''}`}>
                      <td className="py-1 pr-2">
                        <button type="button" aria-expanded={on} onClick={(e) => { e.stopPropagation(); setSel(on ? null : r.id) }} className="min-h-11 text-left leading-tight @4xl:min-h-9">
                          <span className="block font-semibold text-indigo">{r.cliente}</span>
                          <span className="text-[12px] text-muted">{r.numero}<span className="@2xl:hidden"> · {r.ramo_label}</span></span>
                        </button>
                      </td>
                      <td className="hidden py-1 pr-2 @2xl:table-cell">{r.ramo_label}</td>
                      <td className="hidden py-1 pr-2 @5xl:table-cell">{r.aseguradora_label.replace('Aseguradora ', '')}</td>
                      <td className="hidden whitespace-nowrap py-1 pr-2 tabular-nums @2xl:table-cell">{r.vence_label}</td>
                      <td className="hidden py-1 pr-4 text-right tabular-nums @2xl:table-cell">{usd(r.prima_label)}</td>
                      <td className="py-1 text-right @2xl:text-left"><Estado v={r.estado_var}>{r.estado_label}</Estado></td>
                    </tr>
                    {on && <tr className="@4xl:hidden"><td colSpan={6} className="py-2"><Ficha p={r} onTab={onTab} onClose={() => setSel(null)} /></td></tr>}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-8 text-center text-[14px] text-muted">Ninguna póliza de la muestra coincide con su búsqueda.</p>}
          {!all && rows.length > 5 && <button type="button" onClick={() => setAll(true)} className="mt-2 min-h-11 w-full rounded-[6px] bg-lilac text-[14px] font-semibold text-violet @4xl:hidden">Ver más pólizas de la muestra</button>}
          <Note className="mt-2">{D.tabla_nota}</Note>
        </div>
        <div className={p ? 'hidden @4xl:block' : ''}>
          {p ? <Ficha p={p} onTab={onTab} onClose={() => setSel(null)} /> : (
            <>
              <Sub>Pólizas por ramo</Sub>
              <Bars rows={D.por_ramo} color="var(--gs-violet)" />
              <div className="hidden @4xl:block">
                <Sub className="mt-5">Pólizas por aseguradora</Sub>
                <Bars rows={D.por_aseguradora} color="var(--gs-sky-600)" />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

/* ---------- Renovaciones ---------- */
const DUE = D.polizas.filter((p) => p.dias >= 0 && p.dias <= 30)
export function messageFor(p) {
  if (p.id === D.guion.poliza) return D.guion.pasos.find((s) => s.mensaje).mensaje
  return `Hola, ${p.cliente}: su póliza de ${p.ramo_label.toLowerCase()} vence el ${p.vence_label}. ¿Desea que preparemos la renovación? Quedamos a su orden.`
}
export function Renovaciones({ focus }) {
  const { sent, remind } = useStore()
  const [sel, setSel] = useState(focus || DUE[0].id)
  useEffect(() => { if (focus) setSel(focus) }, [focus])
  const p = POL[sel]
  return (
    <div className="grid flex-1 gap-6 @4xl:grid-cols-[minmax(0,1fr)_290px]">
      <div className="min-w-0">
        <Sub>Próximos 30 días</Sub>
        <div className="relative mx-3 mb-9 mt-5 h-0.5 bg-indigo-200" aria-hidden="true">
          {[0, 10, 20, 30].map((d) => <span key={d} className="absolute top-3 -translate-x-1/2 whitespace-nowrap text-[12px] text-muted" style={{ left: `${(d / 30) * 100}%` }}>{d === 0 ? 'Hoy' : d}</span>)}
          {DUE.map((r) => <span key={r.id} className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-transform ${sel === r.id ? 'scale-150' : ''}`}
            style={{ left: `${(r.dias / 30) * 100}%`, background: sent[r.id] ? 'var(--estado-vigente)' : 'var(--estado-por-vencer)' }} />)}
        </div>
        <ul>
          {DUE.map((r) => (
            <li key={r.id} className={`flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line px-2 py-1.5 @2xl:flex-nowrap ${sel === r.id ? 'bg-violet-100' : ''}`}>
              <button type="button" aria-pressed={sel === r.id} onClick={() => setSel(r.id)} className="flex min-h-11 min-w-0 flex-1 basis-full items-center gap-3 text-left @2xl:basis-0">
                <span className="w-9 shrink-0 text-center leading-none"><b className="block font-display text-[26px] font-bold leading-[0.9] tabular-nums text-indigo">{r.dias}</b><span className="text-[12px] text-muted">días</span></span>
                <span className="min-w-0 text-[13px] leading-snug"><b className="block text-[14px] font-semibold text-indigo">{r.cliente}</b><span className="text-muted">{r.ramo_label} · vence el {r.vence_label} · {r.prima_label.replace(' ', '\u00a0')}</span></span>
              </button>
              <button type="button" className="ui-btn w-full @2xl:w-auto" data-quiet={sent[r.id] || sel === r.id ? undefined : ''} disabled={sent[r.id]} onClick={() => { setSel(r.id); remind(r) }}>
                {sent[r.id] ? <><Check size={16} aria-hidden="true" />Registrado</> : 'Enviar recordatorio'}<span className="sr-only"> a {r.cliente}</span>
              </button>
            </li>
          ))}
        </ul>
        <Note className="mt-2">Muestra de {DUE.length} de las {D.kpis[1].valor_label} pólizas que vencen en 30 días.</Note>
      </div>
      <div className="self-start rounded-[8px] bg-lilac p-4">
        <Sub>Mensaje preparado</Sub>
        <p className="text-[13px] text-muted">Para {p.cliente}</p>
        <p className="mt-3 rounded-[8px] rounded-tl-none bg-white p-3 text-[14px] leading-relaxed">{messageFor(p)}</p>
        <button type="button" className={`ui-btn mt-3 w-full ${focus && !sent[p.id] ? 'ring-hint' : ''}`} disabled={sent[p.id]} onClick={() => remind(p)}>
          {sent[p.id] ? <><Check size={16} aria-hidden="true" />Recordatorio registrado</> : <><Send size={15} aria-hidden="true" />Enviar recordatorio</>}
        </button>
        <Note className="mt-2">Demo: no se envía ningún mensaje.</Note>
      </div>
    </div>
  )
}

/* ---------- Cobros ---------- */
export function ComisionesChart({ h = 150 }) {
  const max = Math.max(...D.por_mes.map((m) => m.comisiones))
  const label = D.por_mes.map((m) => `${m.mes} ${usd(m.comisiones_label)}${m.parcial ? ' (mes en curso)' : ''}`).join(', ')
  return (
    <div role="img" aria-label={`Comisiones por mes en USD: ${label}`}>
      <div className="flex items-end gap-2 border-b border-indigo-300" style={{ height: h }}>
        {D.por_mes.map((m) => (
          <div key={m.mes} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
            <span className="text-[12px] font-semibold tabular-nums">{usd(m.comisiones_label)}</span>
            <span className={`mx-auto mt-1 block w-full max-w-[48px] shrink-0 rounded-t-[3px] ${m.parcial ? 'hatch' : 'bg-violet'}`} style={{ height: `${(m.comisiones / max) * (h - 28)}px` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2 text-center text-[12px] text-muted">{D.por_mes.map((m) => <span key={m.mes} className="flex-1">{m.mes.slice(0, 3)}</span>)}</div>
    </div>
  )
}
const AGE = ['--estado-vigente', '--estado-por-vencer-300', '--estado-por-vencer', '--estado-vencida']
export function Cobros() {
  const late = D.kpis.find((k) => k.id === 'pendiente')
  return (
    <>
      <div className="grid gap-x-8 gap-y-6 @4xl:grid-cols-2">
        <div>
          <Sub>Recibos por antigüedad (USD)</Sub>
          <div className="mt-3 flex h-9 gap-0.5 overflow-hidden rounded-[4px]" aria-hidden="true">
            {D.cobros.map((c, i) => <span key={c.id} style={{ flexGrow: c.monto, flexBasis: 0, background: `var(${AGE[i]})` }} />)}
          </div>
          <dl className="mt-2 text-[13px]">
            {D.cobros.map((c, i) => <div key={c.id} className="flex items-center gap-2 border-b border-line py-1.5"><dt className="flex items-center gap-2"><span className="size-3 rounded-[2px]" style={{ background: `var(${AGE[i]})` }} aria-hidden="true" />{c.nombre}</dt><dd className="ml-auto font-semibold tabular-nums">{usd(c.monto_label)}</dd></div>)}
          </dl>
          <p className="mt-3 text-[14px]"><b className="font-display text-[24px] font-bold" style={{ color: 'var(--estado-vencida-text)' }}>{late.valor_label}</b> <span className="text-muted">en cobros atrasados</span></p>
        </div>
        <div>
          <Sub>Comisiones por mes (USD)</Sub>
          <div className="mt-3"><ComisionesChart h={176} /></div>
          <Note className="mt-2">Agosto de 2026 a enero de 2027. Enero, con trama, es el mes en curso.</Note>
        </div>
      </div>
      <Sub className="mt-6">Comisión por póliza</Sub>
      <table className="mt-1 w-full text-[13px]">
        <thead>
          <tr className="border-b border-indigo-200 text-left text-[12px] text-muted">
            <th className="py-1.5 font-medium">Cliente</th><th className="hidden py-1.5 font-medium @2xl:table-cell">Ejecutivo</th>
            <th className="py-1.5 text-right font-medium">Prima (USD)</th><th className="hidden w-20 py-1.5 text-right font-medium @2xl:table-cell">%</th>
            <th className="py-1.5 text-right font-medium">Comisión (USD)</th>
          </tr>
        </thead>
        <tbody>
          {D.polizas.slice(0, 6).map((p) => (
            <tr key={p.id} className="border-b border-line">
              <td className="py-2 pr-2 font-medium text-indigo">{p.cliente}</td><td className="hidden py-2 @2xl:table-cell">{p.ejecutivo}</td>
              <td className="py-2 text-right tabular-nums">{usd(p.prima_label)}</td><td className="hidden py-2 text-right tabular-nums @2xl:table-cell">{p.comision_pct}</td>
              <td className="py-2 text-right font-semibold tabular-nums">{usd(p.comision_label)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Note className="mt-2">Muestra de 6 pólizas.</Note>
    </>
  )
}

/* ---------- Siniestros ---------- */
export function Track({ s }) {
  const n = D.etapas_siniestro.length
  const pos = (i) => ((i - 0.5) / n) * 100
  return (
    <div className="relative h-7" role="img" aria-label={`Etapa ${s.etapa} de ${n}: ${s.etapa_label}`}>
      <span className="absolute top-1/2 h-1 -translate-y-1/2 bg-indigo-100" style={{ left: `${pos(1)}%`, right: `${100 - pos(n)}%` }} />
      <span className="absolute top-1/2 h-1 -translate-y-1/2 bg-violet" style={{ left: `${pos(1)}%`, width: `${pos(s.etapa) - pos(1)}%` }} />
      {D.etapas_siniestro.map((e, i) => {
        const k = i + 1
        const past = k < s.etapa || s.etapa === n
        const look = past ? 'size-5 bg-violet text-white' : k === s.etapa ? 'size-6 border-[3px] border-violet bg-sky-200' : 'size-4 border-2 border-indigo-200 bg-white'
        return <span key={e} className={`absolute top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${look}`} style={{ left: `${pos(k)}%` }}>{past && <Check size={13} strokeWidth={3} />}</span>
      })}
    </div>
  )
}
export function Siniestros() {
  const { sent, notifyClaim } = useStore()
  const cols = '@4xl:grid @4xl:grid-cols-[196px_minmax(0,1fr)_132px] @4xl:gap-4'
  return (
    <>
      <div className={`hidden border-b border-indigo-200 pb-2 text-[12px] text-muted ${cols}`} aria-hidden="true">
        <span>Caso</span>
        <span className="grid grid-cols-5 text-center leading-tight">{D.etapas_siniestro.map((e) => <span key={e} className="px-1">{e}</span>)}</span>
      </div>
      <ul>
        {D.siniestros.map((s) => (
          <li key={s.id} className={`border-b border-line py-3.5 @4xl:items-center ${cols}`}>
            <div className="flex items-start justify-between gap-2 text-[13px] leading-snug @4xl:block">
              <div><b className="block text-[14px] font-semibold text-indigo">{s.tipo}</b><span className="text-muted">{s.cliente}</span></div>
              <span className="@4xl:hidden"><Estado v={s.estado_var}>{s.estado_label}</Estado></span>
              <span className="hidden text-[12px] text-muted @4xl:block">Desde el {s.abierto_label}</span>
            </div>
            <div className="mt-2 @4xl:mt-0">
              <Track s={s} />
              <p className="mt-1 text-[13px] leading-snug @4xl:text-center"><b className="font-semibold @4xl:hidden">{s.etapa_label}. </b>{s.siguiente}. <span className="text-muted">{s.ejecutivo}</span></p>
            </div>
            <div className="mt-2 @4xl:mt-0 @4xl:text-right">
              {s.etapa === 5 ? <span className="hidden @4xl:inline"><Estado v={s.estado_var}>{s.estado_label}</Estado></span> : (
                <button type="button" className="ui-btn w-full @4xl:w-auto" data-quiet={sent[s.id] ? undefined : ''} disabled={sent[s.id]} onClick={() => notifyClaim(s)}>
                  {sent[s.id] ? <><Check size={16} aria-hidden="true" />Registrado</> : 'Avisar al cliente'}<span className="sr-only">: {s.cliente}</span>
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

/* ---------- Documentos ---------- */
export function Documentos({ onTab }) {
  const [q, setQ] = useState('')
  const [tipo, setTipo] = useState('todos')
  const [sel, setSel] = useState(D.documentos[0].id)
  const tipos = [{ id: 'todos', nombre: 'Todos' }, ...[...new Set(D.documentos.map((d) => d.tipo))].map((t) => ({ id: t, nombre: t }))]
  const rows = D.documentos.filter((d) => (tipo === 'todos' || d.tipo === tipo) && (!q || fold(d.nombre + d.cliente).includes(fold(q))))
  const doc = D.documentos.find((d) => d.id === sel)
  const pol = D.polizas.filter((p) => p.cliente === doc.cliente)
  const sin = D.siniestros.filter((s) => s.cliente === doc.cliente)
  const line = 'flex items-center justify-between gap-2 border-t border-indigo-100 py-1'
  const lnk = 'min-h-9 text-left font-medium text-violet hover:underline'
  return (
    <div className="grid flex-1 gap-6 @4xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div className="flex flex-col gap-2 @2xl:flex-row">
          <SearchBox value={q} onChange={setQ} label="Buscar documento" width="@2xl:w-[178px]" />
          <Chips label="Filtrar por tipo" value={tipo} onChange={setTipo} items={tipos} />
        </div>
        <ul className="mt-3 border-t border-indigo-200">
          {rows.map((d) => {
            const F = d.nombre.endsWith('.jpg') ? FileImage : FileText
            return (
              <li key={d.id}>
                <button type="button" aria-pressed={sel === d.id} onClick={() => setSel(d.id)} className={`flex min-h-16 w-full items-center gap-3 border-b border-line px-2 text-left text-[13px] ${sel === d.id ? 'bg-violet-100' : 'hover:bg-lilac'}`}>
                  <F size={26} strokeWidth={1.5} className="shrink-0 text-violet" aria-hidden="true" />
                  <span className="min-w-0 flex-1 leading-snug"><b className="block text-[14px] font-semibold text-indigo">{d.nombre}</b><span className="text-muted">{d.cliente}</span></span>
                  <span className="hidden w-20 @2xl:block">{d.tipo}</span><span className="hidden whitespace-nowrap text-muted @2xl:block">{d.fecha_label}</span>
                  <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
        {rows.length === 0 && <p className="py-8 text-center text-[14px] text-muted">Ningún documento de la muestra coincide con su búsqueda.</p>}
        <Note className="mt-2">Muestra de {D.documentos.length} documentos.</Note>
      </div>
      <div className="self-start rounded-[8px] bg-lilac p-4" aria-live="polite">
        <Sub>Expediente de {doc.cliente}</Sub>
        <div className="mt-3 rounded-[4px] bg-white p-4 shadow-[var(--shadow-md)]">
          <p className="text-[13px] font-semibold text-indigo">{doc.nombre}</p>
          <p className="text-[12px] text-muted">{doc.tipo} · {doc.fecha_label}</p>
          <div className="mt-3 space-y-2" aria-hidden="true">{[100, 92, 97, 64, 88, 40].map((w) => <span key={w} className="block h-1.5 rounded bg-indigo-100" style={{ width: `${w}%` }} />)}</div>
        </div>
        <ul className="mt-3 text-[13px]">
          {pol.map((p) => <li key={p.id} className={line}><button type="button" className={lnk} onClick={() => onTab('cartera', p.id)}>Póliza {p.numero}</button><Estado v={p.estado_var}>{p.estado_label}</Estado></li>)}
          {sin.map((s) => <li key={s.id} className={line}><button type="button" className={lnk} onClick={() => onTab('siniestros')}>{s.tipo}</button><Estado v={s.estado_var}>{s.estado_label}</Estado></li>)}
        </ul>
      </div>
    </div>
  )
}

/* ---------- Agenda ---------- */
export function Agenda() {
  const { log, done, finish } = useStore()
  return (
    <div className="grid flex-1 content-start gap-8 @4xl:grid-cols-2">
      <div>
        <Sub>Tareas</Sub>
        <ul className="mt-2">
          {D.tareas.map((t) => (
            <li key={t.id} className="border-t border-line">
              <label className={`flex min-h-16 items-center gap-3 px-1 py-2 text-[14px] leading-snug ${done[t.id] ? 'text-muted line-through' : 'cursor-pointer'}`}>
                <input type="checkbox" checked={!!done[t.id]} disabled={!!done[t.id]} onChange={() => finish(t)} className="size-5 shrink-0 accent-[var(--gs-violet)]" />
                <span className="flex-1"><span className="block font-medium">{t.texto}</span><span className="text-[13px] text-muted">{t.responsable}</span></span>
                <Estado v={t.cuando === 'Hoy' ? '--estado-por-vencer' : '--estado-neutro'}>{t.cuando}</Estado>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <Sub>Gestiones realizadas</Sub>
        {log.length === 0 ? <p className="mt-2 rounded-[8px] bg-lilac p-4 text-[14px] text-muted">Marque una tarea o envíe un recordatorio: quedará guardado aquí con fecha, hora y responsable.</p> : (
          <ul className="mt-2">
            {log.map((g) => (
              <li key={g.id} className="slot-in flex gap-3 border-t border-line px-1 py-3 text-[14px] leading-snug">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white" style={{ background: 'var(--estado-vigente)' }}><Check size={13} strokeWidth={3} aria-hidden="true" /></span>
                <span><span className="block font-medium">{g.texto}</span><span className="text-[13px] text-muted">{D.fecha_label}, {g.hora} · {g.responsable}</span></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
