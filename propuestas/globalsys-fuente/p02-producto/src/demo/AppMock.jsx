import { useEffect, useId, useRef } from 'react'
import { C, DemoTag, Icon } from '../lib.jsx'
import { Agenda, Cartera, Cobros, Documentos, Renovaciones, Siniestros } from './views.jsx'

const D = C.demo
export const TABS = [
  { id: 'cartera', nombre: 'Cartera', icono: 'layers', View: Cartera, n: D.kpis[0].valor_label },
  { id: 'renovaciones', nombre: 'Renovaciones', icono: 'calendar-clock', View: Renovaciones, n: D.kpis[1].valor_label },
  { id: 'cobros', nombre: 'Cobros', icono: 'wallet', View: Cobros },
  { id: 'siniestros', nombre: 'Siniestros', icono: 'shield-alert', View: Siniestros, n: D.kpis[4].valor_label },
  { id: 'documentos', nombre: 'Documentos', icono: 'folder-open', View: Documentos },
  { id: 'agenda', nombre: 'Agenda', icono: 'list-checks', View: Agenda },
]

/* The product, drawn in HTML. Container queries decide its layout, so the same component works in any column width. */
export default function AppMock({ tab, onTab, focus, hint, className = '', heading: H = 'h2' }) {
  const uid = useId()
  const list = useRef(null)
  const cur = TABS.find((t) => t.id === tab) || TABS[0]

  useEffect(() => {
    const el = list.current
    const b = el?.querySelector('[aria-selected="true"]')
    if (b && el.scrollWidth > el.clientWidth) el.scrollTo({ left: b.offsetLeft - 16, behavior: 'auto' })
  }, [cur.id])

  function onKey(e) {
    const i = TABS.findIndex((t) => t.id === cur.id)
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    const n = step ? (i + step + TABS.length) % TABS.length : e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : -1
    if (n < 0) return
    e.preventDefault()
    onTab(TABS[n].id)
    list.current?.querySelectorAll('[role=tab]')[n]?.focus({ preventScroll: true })
  }

  return (
    <section aria-label={`${D.titulo}. ${D.aviso}`} className={`window @container ${className}`}>
      <div className="flex h-full min-h-0 flex-col @4xl:flex-row">
        {/* Sidebar (a row of tabs on phones) */}
        <div className="on-dark flex shrink-0 flex-col bg-indigo text-white @4xl:w-[208px]">
          <div className="hidden px-5 pb-4 pt-4 @4xl:block">
            <p className="font-display text-[26px] font-bold leading-none">{D.producto}</p>
            <p className="mt-1 text-[12px] text-indigo-200">{D.titulo}</p>
          </div>
          <div ref={list} role="tablist" aria-label="Secciones del sistema" onKeyDown={onKey}
            className="relative flex gap-1 overflow-x-auto p-2 [scrollbar-width:none] @4xl:flex-col @4xl:overflow-visible @4xl:px-3 @4xl:py-0">
            {TABS.map((t) => {
              const on = t.id === cur.id
              return (
                <button key={t.id} type="button" role="tab" id={`${uid}-${t.id}`} aria-selected={on} aria-controls={`${uid}-panel`} tabIndex={on ? 0 : -1}
                  onClick={() => onTab(t.id)}
                  className={`flex min-h-11 shrink-0 items-center gap-2.5 rounded-[7px] px-3 text-left text-[14px] font-medium transition-colors ${on ? 'bg-white text-indigo' : 'text-indigo-100 hover:bg-violet'}`}>
                  <Icon name={t.icono} size={18} />
                  <span>{t.nombre}</span>
                  {t.n && <span className={`ml-auto hidden text-[12px] tabular-nums @4xl:block ${on ? 'text-violet' : 'text-indigo-200'}`}>{t.n}</span>}
                </button>
              )
            })}
          </div>
          {hint && <p className="mx-5 mt-5 hidden border-t border-indigo-300 pt-3 text-[13px] leading-snug text-sky-300 @4xl:block">{hint}</p>}
          <div className="mt-auto hidden items-center gap-2.5 px-5 py-4 @4xl:flex">
            <span className="grid size-9 place-items-center rounded-full bg-sky text-[13px] font-bold text-indigo" aria-hidden="true">PR</span>
            <span className="text-[13px] leading-tight"><b className="block font-semibold">{D.usuario.nombre}</b><span className="text-[12px] text-indigo-200">{D.usuario.rol}</span></span>
          </div>
        </div>

        {/* Main */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex min-h-[52px] flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-2 @4xl:px-6">
            <H className="text-[22px]">{cur.nombre}</H>
            <DemoTag />
            <span className="ml-auto hidden text-[13px] text-muted @md:block">{D.fecha_label}</span>
          </div>
          <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-${cur.id}`} tabIndex={0}
            className="relative min-h-[430px] flex-1 @4xl:min-h-0 @4xl:overflow-y-auto">
            <div key={cur.id} className="view-in flex min-h-full flex-col p-4 @4xl:px-6 @4xl:py-5">
              <cur.View onTab={onTab} focus={focus} />
            </div>
          </div>
          <p className="border-t border-line bg-sand px-4 py-1.5 text-[12px] leading-snug text-muted @4xl:px-6">{D.aviso}</p>
        </div>
      </div>
    </section>
  )
}
