import { useEffect } from 'react'
import { Check, ChevronDown, Minus } from 'lucide-react'
import { C, Confirm, Flag, Icon, Img, MOD, PROD, go } from '../lib.jsx'
import { ClosingCta } from './Home.jsx'

const LIST = ['runner', 'insurisk', 'miweb']
const DEMO_TAB = { cartera: 'cartera', renovaciones: 'renovaciones', cobros: 'cobros', comisiones: 'cobros', siniestros: 'siniestros', documentos: 'documentos', agenda: 'agenda' }

function Detail({ m }) {
  const name = m.confirm ? <Confirm id={m.confirm}>{m.nombre}</Confirm> : m.nombre
  return (
    <div className="view-in">
      <Icon name={m.icono} size={36} className="hidden text-violet lg:block" />
      <h3 className="h-lg mt-3 hidden lg:block">{name}</h3>
      <p className="max-w-[56ch] text-[17px] lg:mt-3">{m.texto}</p>
      <ul className="mt-5 space-y-2.5">{m.puntos.map((p) => <li key={p} className="flex gap-3"><Check size={20} strokeWidth={2.6} className="mt-0.5 shrink-0 text-violet" aria-hidden="true" />{p}</li>)}</ul>
      {m.confirm && <p className="mt-4 text-muted"><Flag /></p>}
      {DEMO_TAB[m.id] && <a href={`#/demo/${DEMO_TAB[m.id]}`} className="btn btn-line mt-6">Verlo en la demo</a>}
    </div>
  )
}

/* Every module of Runner: list + detail on desktop, accordion on phones. "?m=" opens one directly. */
function Explorer({ p, m }) {
  const cur = MOD[m] && p.modulos.includes(m) ? m : p.modulos[0]
  useEffect(() => { if (m) document.getElementById('modulos')?.scrollIntoView({ block: 'start' }) }, []) // eslint-disable-line
  const pick = (id) => go(`/producto/${p.id}?m=${id}`)
  return (
    <section id="modulos" className="wrap scroll-mt-0 py-12 lg:py-20">
      <h2 className="h-lg">Qué hace {p.nombre} por su correduría</h2>
      <div className="mt-7 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        <ul className="border-t border-indigo-200 lg:grid lg:grid-cols-2 lg:gap-x-6">
          {p.modulos.map((id) => {
            const on = id === cur
            return (
              <li key={id} className="border-b border-line">
                <button type="button" aria-expanded={on} onClick={() => pick(id)} className={`flex min-h-[60px] w-full items-center gap-3.5 px-2 text-left transition-colors ${on ? 'lg:bg-indigo lg:text-white' : 'hover:bg-lilac'}`}>
                  <Icon name={MOD[id].icono} size={22} className={on ? 'text-violet lg:text-sky' : 'text-violet'} />
                  <span className="flex-1 font-semibold leading-snug">{MOD[id].nombre}</span>
                  <ChevronDown size={20} className={`shrink-0 text-muted transition-transform lg:hidden ${on ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {on && <div className="px-2 pb-6 pt-1 lg:hidden"><Detail m={MOD[id]} /></div>}
              </li>
            )
          })}
        </ul>
        <div className="hidden self-start rounded-[12px] bg-lilac p-9 lg:sticky lg:block" style={{ top: 'calc(var(--hdr) + var(--proposal-chrome-h, 0px) + 20px)' }} aria-live="polite"><Detail key={cur} m={MOD[cur]} /></div>
      </div>
    </section>
  )
}

function Compare({ current }) {
  const T = C.comparativa
  const cell = (v) => v === 'si' ? <><Check size={22} strokeWidth={2.6} className="mx-auto text-violet" aria-hidden="true" /><span className="sr-only">{T.valores.si}</span></>
    : v === 'no' ? <><Minus size={20} className="mx-auto text-indigo-300" aria-hidden="true" /><span className="sr-only">{T.valores.no}</span></>
      : <Flag className="!whitespace-normal text-muted" />
  return (
    <section className="bg-sand py-14 lg:py-20">
      <div className="wrap">
        <h2 className="h-lg">{T.titulo}</h2>
        <ul className="mt-4 text-[15px] leading-snug sm:hidden">{T.columnas.map((c) => <li key={c} className="py-1"><b className="font-semibold text-indigo">{PROD[c].nombre}:</b> {T.filas[0].textos[c].charAt(0).toLowerCase() + T.filas[0].textos[c].slice(1)}</li>)}</ul>
        <div className="relative mt-4 overflow-x-auto sm:mt-6">
          <table className="w-full table-fixed border-collapse text-[13px] sm:text-[16px]">
            <thead>
              <tr>
                <th className="w-[28%]"><span className="sr-only">Función</span></th>
                {T.columnas.map((c) => <th key={c} scope="col" className={`rounded-t-[10px] px-1.5 py-3 text-center font-display text-[20px] font-bold leading-none sm:text-[26px] ${c === current ? 'bg-indigo text-white' : 'text-indigo'}`}><a href={`#/producto/${c}`} className="inline-flex min-h-9 items-center hover:underline">{PROD[c].nombre}</a></th>)}
              </tr>
            </thead>
            <tbody>
              {T.filas.map((f) => (
                <tr key={f.id} className={`border-b border-indigo-200 ${f.textos ? 'hidden sm:table-row' : ''}`}>
                  <th scope="row" className="py-3 pr-2 text-left font-medium">{f.nombre}</th>
                  {T.columnas.map((c) => <td key={c} className={`px-1.5 py-3 text-center leading-snug sm:px-4 ${c === current ? 'bg-white' : ''}`}>{f.textos ? f.textos[c] : cell(f[c])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-[14px] text-muted"><span className="inline-flex items-center gap-1.5"><Check size={18} strokeWidth={2.6} className="text-violet" aria-hidden="true" />{T.valores.si}</span><span className="inline-flex items-center gap-1.5"><Minus size={18} aria-hidden="true" />{T.valores.no}</span>{T.nota}</p>
      </div>
    </section>
  )
}

function Faqs() {
  return (
    <section className="wrap py-14 lg:py-20">
      <h2 className="h-lg">Preguntas frecuentes</h2>
      <div className="mt-6 border-t border-indigo-200 lg:columns-2 lg:gap-x-14">
        {C.faqs.map((f) => (
          <details key={f.id} className="group break-inside-avoid border-b border-line">
            <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-2 font-semibold text-indigo [&::-webkit-details-marker]:hidden">{f.p}<ChevronDown size={20} className="shrink-0 text-violet transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
            <p className="max-w-[62ch] pb-5 text-muted">{f.confirm ? <Confirm id={f.confirm}>{f.r}</Confirm> : f.r}{f.confirm && <Flag className="ml-2" />}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default function Producto({ route }) {
  const p = PROD[LIST.includes(route.parts[1]) ? route.parts[1] : 'runner']
  const nameConfirm = { insurisk: 'nombre-insurisk', miweb: 'miweb-alcance', runner: 'marca-registrada' }[p.id]
  return (
    <>
      <section id="top" className="bg-lilac">
        <div className="wrap pt-6">
          <nav aria-label="Productos de GlobalSys" className="flex gap-1.5 border-b border-indigo-200">
            {LIST.map((id) => (
              <a key={id} href={`#/producto/${id}`} aria-current={id === p.id ? 'page' : undefined}
                className={`-mb-px flex min-h-12 flex-col justify-center rounded-t-[8px] border border-b-0 px-4 py-2 sm:px-5 ${id === p.id ? 'border-indigo-200 bg-white text-indigo' : 'border-transparent text-violet hover:bg-violet-100'}`}>
                <span className="font-display text-[21px] font-bold leading-none">{PROD[id].nombre}</span><span className="mt-1 hidden text-[13px] text-muted sm:block">{PROD[id].etiqueta}</span>
              </a>
            ))}
          </nav>
        </div>
        <div className="bg-white">
          <div className="wrap grid items-center gap-x-14 gap-y-6 py-9 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:py-14">
            <div>
              <p className="text-[16px] font-semibold text-violet"><Confirm id={nameConfirm}>{p.nombre}</Confirm>: {p.etiqueta.charAt(0).toLowerCase() + p.etiqueta.slice(1)}</p>
              <h1 className="h-xl mt-2 max-w-[18ch]">{p.titular}</h1>
              <p className="mt-4 max-w-[60ch] text-[17px]">{p.descripcion}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a data-main-cta href="#/contacto" className="btn btn-main">Solicitar una demo</a>
                {p.principal && <a href="#/demo/cartera" className="btn btn-line">Probar la demo</a>}
              </div>
            </div>
            <Img name={p.imagen} eager sizes="(min-width: 1024px) 460px, 60vw" className={`mx-auto w-full rounded-[12px] ${p.id === 'insurisk' ? 'bg-violet' : 'fade-edge max-w-[260px] lg:max-w-[400px]'}`} />
          </div>
        </div>
      </section>
      {p.principal ? <Explorer p={p} m={route.query.m} /> : (
        <section className="wrap py-14 lg:py-20">
          <h2 className="h-lg">Qué incluye {p.nombre}</h2>
          <ul className="mt-6 grid gap-x-12 border-t border-indigo-200 sm:grid-cols-2">
            {p.modulos.map((id) => <li key={id} className="flex min-h-[72px] items-center gap-4 border-b border-line py-3"><Icon name={MOD[id].icono} size={26} className="text-violet" /><span className="leading-snug"><b className="block text-[17px] font-semibold text-indigo">{MOD[id].nombre}</b><span className="text-[15px] text-muted">{MOD[id].corto}</span></span></li>)}
          </ul>
          <ul className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">{p.beneficios.map((b) => <li key={b} className="flex gap-2.5 font-medium"><Check size={20} strokeWidth={2.6} className="mt-0.5 shrink-0 text-violet" aria-hidden="true" />{b}</li>)}</ul>
        </section>
      )}
      <Compare current={p.id} />
      {p.principal && <Faqs />}
      <ClosingCta />
    </>
  )
}
