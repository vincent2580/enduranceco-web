import { useState } from 'react'
import { ArrowRight, FileSpreadsheet } from 'lucide-react'
import { C, Confirm, Flag, Icon, Img, MOD, Meridians, PROD } from '../lib.jsx'
import AppMock from '../demo/AppMock.jsx'
import { ComisionesChart, Track } from '../demo/views.jsx'
import ModulePicker from '../ModulePicker.jsx'

const Go = ({ to, children }) => <a href={to} className="link">{children}<ArrowRight size={18} aria-hidden="true" /></a>

function Hero() {
  const [v, setV] = useState({ tab: 'cartera', focus: null })
  return (
    <section id="top" className="relative overflow-hidden bg-[linear-gradient(to_bottom,var(--gs-sky)_0,var(--gs-sky)_calc(100%-220px),var(--white)_calc(100%-220px))]">
      <Meridians className="absolute -right-24 -top-40 w-[560px] text-white opacity-30 lg:-right-72 lg:-top-72 lg:w-[760px] lg:opacity-60" />
      <div className="wrap relative pb-12 pt-7 lg:pb-16 lg:pt-9">
        <div className="grid items-end gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <h1 className="h-xl max-w-[28ch] lg:!text-[60px]">El software para ver toda su correduría en una pantalla</h1>
          <div>
            <p className="max-w-[52ch] text-[16px] text-indigo lg:text-[17px]">{C.empresa.resumen_corto} {C.sitio.heroes[1].texto}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a data-main-cta href="#/contacto" className="btn btn-main">Solicitar una demo</a>
              <a href="#/demo/renovaciones?paso=1" className="btn btn-line hidden sm:inline-flex">Ver el recorrido guiado</a>
            </div>
          </div>
        </div>
        <AppMock className="rise mt-7 lg:mt-8 lg:h-[620px]" tab={v.tab} focus={v.focus} onTab={(tab, focus = null) => setV({ tab, focus })}
          hint="Pruébelo aquí mismo: pulse una sección, filtre o abra una póliza." />
      </div>
    </section>
  )
}

/* Four product fragments in one ruled frame, then the rest of the modules as a plain list */
function Features() {
  const claim = C.demo.siniestros[0]
  const rest = ['clientes', 'multi-aseguradora', 'agenda', 'comunicaciones', 'reportes', 'contabilidad', 'accesos', 'colectivas', 'movil']
  const Text = ({ id, to, label }) => (
    <div>
      <h3 className="h-md">{MOD[id].nombre}</h3>
      <p className="mt-2 max-w-[46ch] text-[16px] text-muted">{MOD[id].texto}</p>
      <Go to={to}>{label}</Go>
    </div>
  )
  return (
    <section className="wrap pb-14 pt-3 lg:pb-24 lg:pt-8">
      <h2 className="h-lg max-w-[20ch]">Lo que una correduría hace cada día</h2>
      <div className="mt-8 grid gap-px overflow-hidden rounded-[12px] border border-line bg-line lg:grid-cols-12">
        <div className="grid gap-6 bg-white p-5 sm:p-8 md:grid-cols-2 lg:col-span-7">
          <Text id="renovaciones" to="#/demo/renovaciones" label="Verlo en la demo" />
          <ol className="relative self-center border-l-2 border-violet pl-5">
            {MOD.renovaciones.puntos.slice(0, 2).map((p) => <li key={p} className="relative pb-5 text-[15px] font-semibold text-indigo before:absolute before:-left-[27px] before:top-1.5 before:size-3 before:rounded-full before:border-2 before:border-violet before:bg-white">{p}</li>)}
            <li className="rounded-[8px] rounded-tl-none bg-lilac p-3.5 text-[14px] leading-relaxed">{C.demo.guion.pasos[2].mensaje}<span className="mt-1.5 block text-[12px] text-muted">Mensaje de ejemplo, datos ficticios</span></li>
          </ol>
        </div>
        <div className="flex flex-col justify-between gap-5 bg-lilac p-5 sm:p-8 lg:col-span-5">
          <Text id="comisiones" to="#/demo/cobros" label="Verlo en la demo" />
          <div><ComisionesChart h={140} /><p className="mt-2 text-[12px] text-muted">Comisiones por mes en USD, datos ficticios. Enero es el mes en curso.</p></div>
        </div>
        <div className="flex flex-col justify-between gap-6 bg-lilac p-5 sm:p-8 lg:col-span-5">
          <Text id="siniestros" to="#/demo/siniestros" label="Verlo en la demo" />
          <div className="rounded-[8px] bg-white p-4 text-[14px]">
            <p className="flex justify-between gap-2"><b className="font-semibold text-indigo">{claim.tipo}</b><span className="text-muted">{claim.ramo_label}</span></p>
            <div className="-mx-3 mt-2"><Track s={claim} /></div>
            <p className="mt-2">{claim.etapa_label}. <span className="text-muted">{claim.siguiente}.</span></p>
            <p className="mt-1 text-[12px] text-muted">Caso de ejemplo, datos ficticios</p>
          </div>
        </div>
        <div className="grid items-start gap-4 bg-white p-5 sm:p-8 md:grid-cols-2 lg:col-span-7">
          <Text id="documentos" to="#/demo/documentos" label="Verlo en la demo" />
          <Img name="prod-documental" sizes="(min-width: 768px) 340px, 90vw" className="fade-edge mx-auto aspect-square w-full max-w-[230px] object-cover lg:max-w-[320px]" />
        </div>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-x-5 sm:gap-x-10 lg:mt-8 lg:grid-cols-3">
        {rest.map((id) => (
          <li key={id} className="border-b border-line"><a href={`#/producto/runner?m=${id}`} className="group flex min-h-[60px] items-center gap-2.5 py-2 sm:gap-3.5">
            <Icon name={MOD[id].icono} size={22} className="text-violet" />
            <span className="leading-snug"><b className="block text-[15px] font-semibold text-indigo group-hover:underline sm:text-[16px]">{MOD[id].nombre}</b><span className="hidden text-[14px] text-muted sm:inline">{MOD[id].corto}</span></span>
          </a></li>
        ))}
      </ul>
    </section>
  )
}

function BeforeAfter() {
  return (
    <section className="bg-lilac py-14 lg:py-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="h-lg">Antes y con GlobalSys</h2>
          <Flag className="text-muted">Comparación ilustrativa</Flag>
        </div>
        <div className="mt-8 lg:grid lg:grid-cols-[180px_minmax(0,1fr)_minmax(0,1.15fr)]" role="table" aria-label="Antes y con GlobalSys">
          <div role="row" className="hidden lg:contents">
            <span role="columnheader" className="sr-only">Tema</span>
            <span role="columnheader" className="col-start-2 px-6 pb-3 text-[15px] font-semibold text-muted">Antes</span>
            <span role="columnheader" className="rounded-t-[12px] bg-indigo px-7 py-3.5 font-display text-[22px] font-bold leading-none text-white">Con GlobalSys</span>
          </div>
          {C.sin_con.map((r, i) => (
            <div key={r.id} role="row" className="mb-3 overflow-hidden rounded-[10px] bg-white lg:mb-0 lg:contents">
              <h3 role="rowheader" className="flex items-center px-4 pt-4 text-[22px] lg:border-t lg:border-indigo-200 lg:px-0 lg:py-4">{r.tema}</h3>
              <p role="cell" className="flex items-center px-4 py-2 text-[15px] text-muted lg:border-t lg:border-indigo-200 lg:px-6 lg:py-4 lg:text-[16px]"><span><span className="font-semibold lg:hidden">Antes: </span>{r.sin}</span></p>
              <p role="cell" className={`flex items-center border-t border-line px-4 py-3 font-medium text-indigo lg:bg-white lg:px-7 lg:py-4 lg:text-[17px] ${i === C.sin_con.length - 1 ? 'lg:rounded-b-[12px]' : ''}`}><span><span className="font-semibold text-violet lg:hidden">Con GlobalSys: </span>{r.con}</span></p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Profiles() {
  const [on, setOn] = useState('agencia')
  return (
    <section className="on-dark bg-indigo py-14 text-white lg:py-24">
      <div className="wrap grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="relative hidden aspect-square overflow-hidden rounded-[12px] bg-violet lg:block">
          {C.perfiles.map((p) => <Img key={p.id} name={p.imagen} sizes="600px" alt={p.id === on ? undefined : ''} className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${p.id === on ? 'opacity-100' : 'opacity-0'}`} />)}
        </div>
        <div>
          <h2 className="h-lg !text-white">Para corredores, corredurías y redes</h2>
          <ul className="mt-6 border-t border-indigo-300">
            {C.perfiles.map((p) => (
              <li key={p.id} className="border-b border-indigo-300">
                <a href={`#/para-quien/${p.id}`} onMouseEnter={() => setOn(p.id)} onFocus={() => setOn(p.id)} className="group flex items-start gap-4 py-5 lg:gap-5 lg:py-6">
                  <Img name={p.imagen} sizes="96px" alt="" className="size-20 shrink-0 rounded-[8px] bg-violet object-cover lg:hidden" />
                  <span className="min-w-0 flex-1">
                    <span className={`block font-display text-[24px] font-bold leading-tight transition-colors lg:text-[28px] ${p.id === on ? 'lg:text-sky' : ''}`}>{p.nombre}</span>
                    <span className="mt-1 block text-[16px] leading-snug text-indigo-100">{p.titular}</span>
                  </span>
                  <ArrowRight size={24} className="mt-1.5 hidden shrink-0 text-sky transition-transform group-hover:translate-x-1 sm:block" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Integrations() {
  const left = [
    { icon: 'network', t: 'Aseguradoras', d: 'Conexiones por servicio web' },
    { excel: true, t: 'Excel', d: 'Carga del grupo asegurado en pólizas colectivas' },
  ]
  const right = [
    { icon: 'message-square', t: 'Correo electrónico y SMS', d: 'Avisos por fecha y hora' },
    { icon: 'calculator', t: 'Contabilidad', d: 'Integrada con la administración' },
  ]
  const Item = ({ x }) => (
    <li className="flex items-center gap-4 border-b-2 border-sky py-5 lg:min-h-[108px]">
      {x.excel ? <FileSpreadsheet size={28} strokeWidth={1.7} className="shrink-0 text-violet" aria-hidden="true" /> : <Icon name={x.icon} size={28} className="text-violet" />}
      <span className="leading-snug"><b className="block text-[17px] font-semibold text-indigo">{x.t}</b><span className="text-[15px] text-muted">{x.d}</span></span>
    </li>
  )
  return (
    <section className="wrap py-14 lg:py-24">
      <h2 className="h-lg">Conectado con lo que ya usa</h2>
      <Confirm id="multi-aseguradora" as="p" className="mt-3 w-fit max-w-[62ch] text-muted">Las conexiones con cada aseguradora se evalúan una por una. <Flag /></Confirm>
      <div className="mt-6 grid items-center lg:grid-cols-[minmax(0,1fr)_220px_minmax(0,1fr)]">
        <ul>{left.map((x) => <Item key={x.t} x={x} />)}</ul>
        <div className="order-first grid place-items-center rounded-[12px] bg-indigo px-6 py-6 text-center text-white lg:order-none lg:h-[252px]">
          <span><b className="block font-display text-[40px] font-bold leading-none">Runner</b><span className="mt-2 block text-[14px] text-sky-300">{MOD.cartera.corto}</span></span>
        </div>
        <ul className="lg:[&>li]:pl-8">{right.map((x) => <Item key={x.t} x={x} />)}</ul>
      </div>
    </section>
  )
}

function Products() {
  const [runner, ...others] = ['runner', 'insurisk', 'miweb'].map((i) => PROD[i])
  return (
    <section className="wrap pb-16 lg:pb-24">
      <h2 className="h-lg">Nuestros productos</h2>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div className="on-dark flex flex-col items-start rounded-[12px] bg-violet p-6 text-white lg:p-8">
          <h3 className="text-[44px] !text-white">{runner.nombre}</h3>
          <p className="mt-1 text-[17px] font-semibold text-sky-200">{runner.etiqueta}</p>
          <p className="mb-6 mt-4 max-w-[48ch]">{runner.descripcion}</p>
          <a href="#/producto/runner" className="btn mt-auto bg-white text-indigo hover:bg-sky-200">Ver Runner</a>
        </div>
        {others.map((p) => (
          <div key={p.id} className="flex flex-col items-start rounded-[12px] border border-indigo-200 p-6 lg:p-8">
            <h3 className="text-[32px]">{p.id === 'insurisk' ? <Confirm id="nombre-insurisk">{p.nombre}</Confirm> : <Confirm id="miweb-alcance">{p.nombre}</Confirm>}</h3>
            <p className="mt-1 font-semibold text-violet">{p.etiqueta}</p>
            <p className="mb-3 mt-4 text-[15px] text-muted">{p.descriptor}.</p>
            <div className="mt-auto"><Go to={`#/producto/${p.id}`}>Ver {p.nombre}</Go></div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Clients() {
  const fig = C.empresa.cifras.filter((c) => c.id === 'corretajes' || c.id === 'experiencia')
  return (
    <section className="border-t border-line py-14 lg:py-20">
      <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <h2 className="h-md">Corredurías que han confiado en GlobalSys</h2>
          <Confirm id="clientes" as="ul" className="mt-5 flex flex-wrap gap-x-9 gap-y-2 font-display text-[24px] font-semibold leading-tight text-violet lg:text-[30px]">
            {C.clientes.items.filter((c) => c.destacar).map((c) => <li key={c.id}>{c.nombre}</li>)}
          </Confirm>
          <p className="mt-4 text-[14px] text-muted">{C.clientes.nota}</p>
        </div>
        <dl className="grid grid-cols-2 content-start gap-6 lg:border-l lg:border-line lg:pl-10">
          {fig.map((f) => (
            <Confirm key={f.id} id={f.confirm} as="div" className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-[14px] leading-snug text-muted">{f.etiqueta} <Flag className="mt-1" /></dt>
              <dd className="font-display text-[40px] font-bold leading-none text-indigo lg:text-[52px]">{f.prefijo}{f.valor}{f.sufijo}</dd>
            </Confirm>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function ClosingCta({ title = 'Véalo con un caso parecido al suyo', text = 'Cuéntenos cómo trabaja hoy su correduría y le mostramos GlobalSys.' }) {
  return (
    <section className="relative overflow-hidden bg-sky">
      <Meridians className="absolute -bottom-72 -left-24 w-[560px] text-white opacity-30 lg:opacity-60" />
      <div className="wrap relative flex flex-col items-start justify-between gap-6 py-14 lg:flex-row lg:items-center lg:py-16">
        <div><h2 className="h-lg">{title}</h2><p className="mt-2 text-[17px] text-indigo">{text}</p></div>
        <a href="#/contacto" className="btn btn-main shrink-0">Solicitar una demo</a>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <BeforeAfter />
      <Profiles />
      <section className="bg-lilac py-14 lg:py-24">
        <div className="wrap">
          <h2 className="h-lg">Arme su solución por módulos</h2>
          <p className="mb-8 mt-3 max-w-[60ch] text-[17px] text-muted">Elija lo que necesita hoy y vea cómo quedaría el menú de su sistema.</p>
          <ModulePicker />
        </div>
      </section>
      <Integrations />
      <Products />
      <Clients />
      <ClosingCta />
    </>
  )
}
