<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { C, estado, perfil, slugOf, rutaPerfil, quitarPerfil, DEMO_CTA, cf } from './store.js'
import { irConTransicion } from './router.js'

const route = useRoute()
const NAV = [
  ['/para-quien', 'Para quién'], ['/productos', 'Productos'], ['/demo', 'Demo'], ['/nosotros', 'Nosotros'], ['/contacto', 'Contacto'],
]
const menu = ref(false)
const pop = ref(false)
const popBtn = ref(null)
const menuBtn = ref(null)
const popEl = ref(null)
watch(() => route.fullPath, () => { menu.value = false; pop.value = false })
const elegir = (id) => { pop.value = false; menu.value = false; irConTransicion(rutaPerfil(id)) }
const quitar = () => { quitarPerfil(); pop.value = false; menu.value = false; irConTransicion('/') }
const tecla = (e) => {
  if (e.key !== 'Escape') return
  if (pop.value) { pop.value = false; popBtn.value?.focus() }
  if (menu.value) { menu.value = false; menuBtn.value?.focus() }
}
const fuera = (e) => { if (pop.value && !popEl.value?.contains(e.target)) pop.value = false }
onMounted(() => { addEventListener('keydown', tecla); addEventListener('pointerdown', fuera) })
onUnmounted(() => { removeEventListener('keydown', tecla); removeEventListener('pointerdown', fuera) })
const saltar = () => document.getElementById('contenido')?.focus()
const activo = (to) => route.path === to || (to !== '/' && route.path.startsWith(to)) || (to === '/para-quien' && route.name === 'perfil')
</script>

<template>
  <div class="sitio" :data-tono="estado.perfil || 'todos'">
    <a class="saltar" href="#contenido" @click.prevent="saltar">Ir al contenido</a>
    <header class="cab">
      <div class="cab-barra">
        <RouterLink to="/" class="logo" aria-label="GlobalSys, inicio"><img src="/propuestas/globalsys/logo/l3-oscuro.svg" alt="GlobalSys" width="318" height="73"></RouterLink>
        <nav class="cab-nav" aria-label="Principal">
          <RouterLink v-for="[to, t] in NAV" :key="to" :to="to" :class="{ on: activo(to) }" :aria-current="activo(to) ? 'page' : undefined">{{ t }}</RouterLink>
        </nav>
        <div ref="popEl" class="insignia-caja">
          <button ref="popBtn" type="button" class="insignia" :aria-expanded="pop" aria-controls="menu-perfil" @click="pop = !pop"
            :aria-label="perfil ? `Su perfil: ${perfil.nombre}. Cambiar` : 'Elegir su perfil'">
            <Foto v-if="perfil" :n="perfil.imagen" sizes="80px" deco eager />
            <span v-else class="insignia-vacia"><Ic n="user-round" s="20" /></span>
            <span class="insignia-t"><small>{{ perfil ? 'Su perfil' : 'Sin perfil' }}</small>{{ perfil ? perfil.corto : 'Elegir' }}</span>
            <Ic n="chevron-down" s="18" />
          </button>
          <div v-if="pop" id="menu-perfil" class="pop">
            <p class="pop-t">¿Cómo trabaja usted?</p>
            <button v-for="p in C.perfiles" :key="p.id" type="button" class="pop-op" :class="{ on: p.id === estado.perfil }" @click="elegir(p.id)">
              <Foto :n="p.imagen" sizes="96px" deco eager />
              <span><b>{{ p.corto }}</b><small>{{ p.nombre }}</small></span>
              <Ic v-if="p.id === estado.perfil" n="check" s="20" />
            </button>
            <button v-if="perfil" type="button" class="pop-quitar" @click="quitar"><Ic n="rotate-ccw" s="16" /> Quitar mi perfil</button>
            <p class="aviso-mini">{{ C.sitio.pie }}</p>
          </div>
        </div>
        <RouterLink to="/contacto" class="btn btn-cta cab-cta">{{ DEMO_CTA }}</RouterLink>
        <button ref="menuBtn" type="button" class="hamb" :aria-expanded="menu" aria-controls="menu-movil" :aria-label="menu ? 'Cerrar menú' : 'Abrir menú'" @click="menu = !menu"><Ic :n="menu ? 'x' : 'menu'" s="26" /></button>
      </div>
      <nav v-if="menu" id="menu-movil" class="movil" aria-label="Menú">
        <RouterLink to="/">Inicio</RouterLink>
        <RouterLink v-for="[to, t] in NAV" :key="to" :to="to">{{ t }}</RouterLink>
        <RouterLink to="/contacto" class="btn btn-cta">{{ DEMO_CTA }}</RouterLink>
        <p class="aviso-mini">{{ C.sitio.pie }}</p>
      </nav>
    </header>

    <main id="contenido" tabindex="-1">
      <RouterView v-slot="{ Component }"><component :is="Component" :key="route.name + (route.params.id || '')" class="vista" /></RouterView>
    </main>

    <footer class="pie">
      <div class="pie-panel">
        <div class="pie-marca">
          <img src="/propuestas/globalsys/logo/l3-oscuro.svg" alt="GlobalSys" width="318" height="73" loading="lazy">
          <p>{{ C.empresa.resumen_corto }}</p>
        </div>
        <nav aria-label="Perfiles">
          <h2>¿Cómo trabaja usted?</h2>
          <RouterLink v-for="p in C.perfiles" :key="p.id" :to="`/perfil/${slugOf(p.id)}`">{{ p.nombre }}</RouterLink>
          <RouterLink to="/asistente/1">Asistente de 3 preguntas</RouterLink>
        </nav>
        <nav aria-label="Sitio">
          <h2>Sitio</h2>
          <RouterLink v-for="[to, t] in NAV" :key="to" :to="to">{{ t }}</RouterLink>
        </nav>
        <div>
          <h2>Escríbanos</h2>
          <a :href="`mailto:${C.contacto.correo}`">{{ C.contacto.correo }}</a>
          <p v-for="o in C.contacto.oficinas" :key="o.id" class="pie-of">{{ o.pais }}: <a :href="o.tel_href" v-bind="route.name === 'contacto' ? {} : cf(o.confirm)">{{ o.telefono }}</a></p>
        </div>
      </div>
      <p class="pie-aviso">{{ C.sitio.pie }}<br>Logo: propuesta de renovación (borrador)</p>
    </footer>
  </div>
</template>
