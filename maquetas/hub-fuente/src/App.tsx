import type { ReactNode } from 'react'
import { HashRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router'
import { AccionesProvider } from '@/components/acciones/Acciones'
import { AppLayout } from '@/components/layout/AppLayout'
import { EmptyState } from '@/components/shared'
import { Toaster } from '@/components/toast'
import { Button } from '@/components/ui'
import type { ModuleKey } from '@/data/types'
import Ajustes from '@/pages/Ajustes'
import Calendario from '@/pages/Calendario'
import Cliente from '@/pages/Cliente'
import Dashboard from '@/pages/Dashboard'
import { Cobros } from '@/pages/facturacion/Cobros'
import { Facturas } from '@/pages/facturacion/Facturas'
import { Gastos } from '@/pages/facturacion/Gastos'
import { Impuestos } from '@/pages/facturacion/Impuestos'
import Facturacion from '@/pages/Facturacion'
import Horarios from '@/pages/Horarios'
import ComoFunciona from '@/pages/ComoFunciona'
import Direccion from '@/pages/Direccion'
import Equipo from '@/pages/Equipo'
import Lead from '@/pages/Lead'
import Leads from '@/pages/Leads'
import Hoy from '@/pages/Hoy'
import NoEncontrada from '@/pages/NoEncontrada'
import Proyecto from '@/pages/Proyecto'
import Proyectos from '@/pages/Proyectos'
import Slack from '@/pages/Slack'
import Asistente from '@/pages/Asistente'
import Tareas from '@/pages/Tareas'
import { Documentos } from '@/components/documento'
import Ofertas from '@/pages/Ofertas'
import Trafico from '@/pages/Trafico'
import { Anuncios } from '@/pages/trafico/Anuncios'
import { Email } from '@/pages/trafico/Email'
import { ContenidoTrafico } from '@/pages/trafico/Inicio'
import { Redes } from '@/pages/trafico/Panel'
import { MODULES } from '@/skins'
import { HubProvider, useHub } from '@/state/hub'
import { TourProvider } from '@/tour/Tour'

/** Si el módulo está apagado en Ajustes, la pantalla lo dice en lugar de romperse. */
function Module({ is, children }: { is: ModuleKey; children: ReactNode }) {
  const { modules } = useHub()
  if (modules[is]) return children
  const m = MODULES.find((x) => x.key === is)!
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <EmptyState title={`El módulo «${m.label}» está apagado`} text="Se enciende en Ajustes. Cada empresa usa solo los módulos que necesita." action={<Button asChild><Link to="/ajustes">Ir a Ajustes</Link></Button>} />
    </div>
  )
}

/** Al cambiar de empresa o de persona, las pantallas empiezan de cero (sin pestañas ni textos de la anterior). */
function Fresh() {
  const { skinId, me } = useHub()
  return <Outlet key={`${skinId}-${me.id}`} />
}

export default function App() {
  return (
    <HubProvider>
      <HashRouter>
        <TourProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/hoy" replace />} />
            <Route element={<Documentos><AccionesProvider><AppLayout /></AccionesProvider></Documentos>}>
              <Route element={<Fresh />}>
                <Route path="/hoy" element={<Hoy />} />
                <Route path="/direccion" element={<Module is="direccion"><Direccion /></Module>} />
                <Route path="/ofertas" element={<Ofertas />} />
                <Route path="/tareas" element={<Tareas />} />
                <Route path="/calendario" element={<Module is="calendario"><Calendario /></Module>} />
                <Route path="/proyectos" element={<Proyectos />} />
                <Route path="/proyectos/:id" element={<Proyecto />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/facturacion" element={<Module is="facturacion"><Facturacion /></Module>} />
                <Route path="/facturacion/facturas" element={<Module is="facturacion"><Facturas /></Module>} />
                <Route path="/facturacion/cobros" element={<Module is="facturacion"><Cobros /></Module>} />
                <Route path="/facturacion/gastos" element={<Module is="facturacion"><Gastos /></Module>} />
                <Route path="/facturacion/impuestos" element={<Module is="facturacion"><Impuestos /></Module>} />
                <Route path="/equipo" element={<Equipo />} />
                <Route path="/equipo/horarios" element={<Horarios vista="horarios" />} />
                <Route path="/equipo/vacaciones" element={<Horarios vista="vacaciones" />} />
                <Route path="/slack" element={<Module is="slack"><Slack /></Module>} />
                <Route path="/clientes" element={<Navigate to="/proyectos" replace />} />
                <Route path="/clientes/:id" element={<Cliente />} />
                <Route path="/leads" element={<Module is="leads"><Leads /></Module>} />
                <Route path="/leads/:id" element={<Module is="leads"><Lead /></Module>} />
                <Route path="/trafico" element={<Module is="trafico"><Trafico /></Module>} />
                <Route path="/trafico/anuncios" element={<Module is="trafico"><Anuncios /></Module>} />
                <Route path="/trafico/redes" element={<Module is="trafico"><Redes /></Module>} />
                <Route path="/trafico/email" element={<Module is="trafico"><Email /></Module>} />
                <Route path="/trafico/contenido" element={<Module is="trafico"><ContenidoTrafico /></Module>} />
                <Route path="/asistente" element={<Module is="asistente"><Asistente /></Module>} />
                <Route path="/como-funciona" element={<ComoFunciona />} />
                <Route path="/ajustes" element={<Ajustes />} />
                <Route path="*" element={<NoEncontrada />} />
              </Route>
            </Route>
          </Routes>
        </TourProvider>
      </HashRouter>
      <Toaster />
    </HubProvider>
  )
}
