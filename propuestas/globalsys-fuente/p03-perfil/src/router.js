import { createRouter, createWebHashHistory } from 'vue-router'
import { nextTick } from 'vue'
import { estado, SLUGS } from './store.js'
import Inicio from './views/Inicio.vue'
import Perfil from './views/Perfil.vue'
import ParaQuien from './views/ParaQuien.vue'
import Asistente from './views/Asistente.vue'
import Resultado from './views/Resultado.vue'
import Productos from './views/Productos.vue'
import Producto from './views/Producto.vue'
import Demo from './views/Demo.vue'
import Nosotros from './views/Nosotros.vue'
import Contacto from './views/Contacto.vue'

const BASE = 'GlobalSys (software para corredurías y agencias de seguros) · Propuesta 03 — Guía por perfil'

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: (to, from, saved) => {
    if (saved) return saved
    // Changing the demo tab or the profile inside the same screen keeps the reader where they are.
    if (to.name === 'demo' && from.name === 'demo') return false
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'inicio', component: Inicio },
    { path: '/perfil/:slug(corredor|agencia|red)', name: 'perfil', component: Perfil, meta: { t: 'Su guía' } },
    { path: '/para-quien', name: 'para-quien', component: ParaQuien, meta: { t: 'Para quién' } },
    { path: '/asistente/:n([1-3])', name: 'asistente', component: Asistente, meta: { t: 'Asistente' } },
    { path: '/asistente', redirect: '/asistente/1' },
    { path: '/resultado', name: 'resultado', component: Resultado, meta: { t: 'Recomendación' } },
    { path: '/productos', name: 'productos', component: Productos, meta: { t: 'Productos' } },
    { path: '/productos/:id(runner|insurisk|miweb)', name: 'producto', component: Producto, meta: { t: 'Productos' } },
    { path: '/demo/:vista(resumen|polizas|renovaciones|cobros|siniestros|documentos)?', name: 'demo', component: Demo, meta: { t: 'Demo' } },
    { path: '/nosotros', name: 'nosotros', component: Nosotros, meta: { t: 'Nosotros' } },
    { path: '/contacto', name: 'contacto', component: Contacto, meta: { t: 'Contacto' } },
    { path: '/:x(.*)*', redirect: '/' },
  ],
})

// Opening a profile page IS choosing the profile (deep links included).
router.beforeEach((to) => { if (to.name === 'perfil') estado.perfil = SLUGS[to.params.slug] })

let primera = true
router.afterEach(async (to, from) => {
  document.title = to.meta.t ? `${to.meta.t} · ${BASE}` : BASE
  await nextTick()
  if (!primera && !(to.name === 'demo' && from.name === 'demo')) document.querySelector('main h1')?.focus({ preventScroll: true })
  primera = false
  window.__confirm?.rescan?.()
})

// Shared-element transition: the chosen picture grows into the profile page.
export async function irConTransicion(to, el) {
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || calma) return router.push(to)
  if (el) el.style.viewTransitionName = 'foto-perfil'
  const vt = document.startViewTransition(async () => { if (el) el.style.viewTransitionName = ''; await router.push(to); await nextTick() })
  await vt.finished.catch(() => {})
}
