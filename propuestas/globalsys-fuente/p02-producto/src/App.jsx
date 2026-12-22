import { useEffect, useRef, useState } from 'react'
import { Check, Menu, X } from 'lucide-react'
import { C, StoreProvider, useRoute, useStore } from './lib.jsx'
import Home from './pages/Home.jsx'
import Producto from './pages/Producto.jsx'
import Demo from './pages/Demo.jsx'
import Modulos from './pages/Modulos.jsx'
import ParaQuien from './pages/ParaQuien.jsx'
import Nosotros from './pages/Nosotros.jsx'
import Contacto from './pages/Contacto.jsx'

const NAV = [
  { key: 'producto', to: '#/producto/runner', label: 'Productos' },
  { key: 'demo', to: '#/demo/cartera', label: 'Demo' },
  { key: 'modulos', to: '#/modulos', label: 'Módulos' },
  { key: 'para-quien', to: '#/para-quien', label: 'Para quién' },
  { key: 'nosotros', to: '#/nosotros', label: 'Nosotros' },
  { key: 'contacto', to: '#/contacto', label: 'Contacto' },
]
const PAGES = { '': Home, producto: Producto, demo: Demo, modulos: Modulos, 'para-quien': ParaQuien, nosotros: Nosotros, contacto: Contacto }

function Logo({ className = '' }) {
  return <img src="/propuestas/globalsys/logo/l4-oscuro.svg" width="310" height="75" alt="GlobalSys" className={className} />
}

function Header({ section }) {
  const [open, setOpen] = useState(false)
  const btn = useRef(null)
  useEffect(() => { setOpen(false) }, [section])
  useEffect(() => {
    if (!open) return
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    const close = () => setOpen(false)
    window.addEventListener('keydown', esc)
    window.addEventListener('hashchange', close)
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('hashchange', close) }
  }, [open])
  return (
    <header className="on-dark sticky z-40 bg-indigo text-white" style={{ top: 'var(--proposal-chrome-h, 0px)' }}>
      <div className="wrap flex h-[60px] items-center gap-6">
        <a href="#/" className="-ml-1 shrink-0 rounded px-1" aria-label="GlobalSys, inicio"><Logo className="h-auto w-[162px]" /></a>
        <nav aria-label="Principal" className="ml-auto hidden lg:block">
          <ul className="flex">
            {NAV.map((n) => (
              <li key={n.key}>
                <a href={n.to} aria-current={section === n.key ? 'page' : undefined}
                  className={`relative flex h-[60px] items-center px-3.5 text-[15px] font-medium after:absolute after:inset-x-3.5 after:bottom-0 after:h-[3px] ${section === n.key ? 'text-white after:bg-sky' : 'text-indigo-100 hover:text-white hover:after:bg-indigo-300'}`}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#/contacto" className="btn btn-main hidden !min-h-11 !px-4 !text-[15px] lg:inline-flex">Solicitar una demo</a>
        <button ref={btn} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="-mr-2 ml-auto inline-flex min-h-11 items-center gap-2 px-2 text-[15px] font-medium lg:hidden">
          {open ? 'Cerrar' : 'Menú'}{open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>
      <nav id="menu" hidden={!open} aria-label="Menú" className="absolute inset-x-0 top-full border-t border-indigo-300 bg-indigo pb-5 shadow-[var(--shadow-xl)] lg:!hidden">
        <ul className="wrap">
          {NAV.map((n) => <li key={n.key} className="border-b border-indigo-600"><a href={n.to} aria-current={section === n.key ? 'page' : undefined} onClick={() => setOpen(false)} className="flex min-h-[52px] items-center font-display text-[22px] font-semibold">{n.label}</a></li>)}
        </ul>
        <p className="wrap pt-3 text-[13px] text-indigo-200">{C.sitio.pie}</p>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="on-dark bg-indigo pb-24 pt-12 text-white lg:pb-10">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="h-auto w-[184px]" />
          <p className="mt-3 max-w-[34ch] text-[15px] text-indigo-100">{C.empresa.resumen_corto}</p>
          <p className="mt-6 text-[14px] text-sky-300">{C.sitio.pie}<br />Logo: propuesta de renovación (borrador)</p>
        </div>
        <ul className="grid grid-cols-2 content-start gap-x-6 md:grid-cols-1">
          {NAV.map((n) => <li key={n.key}><a href={n.to} className="inline-flex min-h-11 items-center text-[15px] text-indigo-100 hover:text-white hover:underline md:min-h-9">{n.label}</a></li>)}
        </ul>
        <div className="text-[15px]">
          <a href={`mailto:${C.contacto.correo}`} className="inline-flex min-h-11 items-center underline underline-offset-4 md:min-h-9">{C.contacto.correo}</a>
          {C.contacto.oficinas.map((o) => <p key={o.id} className="mt-2 text-indigo-100">{o.pais}: <a className="inline-flex min-h-11 items-center text-white hover:underline md:min-h-0" href={o.tel_href}>{o.telefono}</a></p>)}
        </div>
      </div>
    </footer>
  )
}

/* Phones: a fixed action bar, shown once the page's own main button has scrolled away */
function ActionBar({ section, path }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (section === 'contacto') { setShow(false); return }
    const el = document.querySelector('[data-main-cta]')
    if (!el) { setShow(true); return }
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: '-60px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [section, path])
  useEffect(() => { document.documentElement.toggleAttribute('data-bar', show) }, [show])
  return (
    <div hidden={!show} className="fixed inset-x-0 bottom-0 z-40 border-t border-indigo-200 bg-white px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 lg:!hidden">
      <a href="#/contacto" className="btn btn-main w-full">Solicitar demo</a>
    </div>
  )
}

function Toast() {
  const { toast, closeToast } = useStore()
  useEffect(() => {
    window.addEventListener('hashchange', closeToast)
    return () => window.removeEventListener('hashchange', closeToast)
  }, [closeToast])
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[92px] z-50 mx-auto w-fit lg:bottom-6">
      {toast && (
        <div key={toast.key} className="on-dark rise pointer-events-auto flex items-center gap-3 rounded-[8px] bg-indigo py-2 pl-4 pr-1 text-[14px] text-white shadow-[var(--shadow-xl)]">
          <Check size={20} className="shrink-0 text-sky" aria-hidden="true" />
          <p className="leading-snug"><b className="font-semibold">{toast.title}.</b> <span className="text-sky-300">Demo: no se ha enviado nada.</span></p>
          <button type="button" onClick={closeToast} aria-label="Cerrar aviso" className="grid size-11 shrink-0 place-items-center rounded-[6px] hover:bg-violet"><X size={18} /></button>
        </div>
      )}
    </div>
  )
}

function Shell() {
  const route = useRoute()
  const section = PAGES[route.parts[0] || ''] ? route.parts[0] || '' : ''
  const Page = PAGES[section]
  const main = useRef(null)
  const first = useRef(true)
  const pageKey = section === 'producto' ? route.path : section
  const anchored = section === 'para-quien' && route.parts[1]

  useEffect(() => {
    if (!first.current) {
      if (!anchored) window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    first.current = false
  }, [pageKey]) // eslint-disable-line

  /* The shared "Por confirmar" layer collects its marks after each screen is in the DOM */
  useEffect(() => {
    const t = [60, 500].map((ms) => setTimeout(() => window.__confirm?.rescan(), ms))
    return () => t.forEach(clearTimeout)
  }, [route.path, route.query.m])

  return (
    <>
      <a href="#contenido" onClick={(e) => { e.preventDefault(); main.current?.focus() }} className="btn btn-main fixed left-4 top-[-80px] z-50 focus:top-3">Ir al contenido</a>
      <Header section={section} />
      <main ref={main} id="contenido" tabIndex={-1} className="outline-none"><Page key={pageKey} route={route} /></main>
      <Footer />
      <ActionBar section={section} path={route.path} />
      <Toast />
    </>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
