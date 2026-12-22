<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { C, perfil, by, mod, cf, DEMO_CTA } from '../store.js'
import Cierre from '../components/Cierre.vue'
const route = useRoute()
const p = computed(() => by(C.productos, route.params.id))
const CONF = { insurisk: 'nombre-insurisk', miweb: 'miweb-alcance' }
const primero = computed(() => (p.value.principal && perfil.value ? perfil.value.modulos : []))
const mods = computed(() => [...primero.value, ...p.value.modulos.filter((m) => !primero.value.includes(m))].map(mod))
</script>
<template>
  <div>
    <section id="top" class="guia prod-hero">
      <nav class="cambio" aria-label="Productos">
        <RouterLink v-for="x in C.productos.filter((x) => !x.secundario)" :key="x.id" :to="`/productos/${x.id}`" :aria-current="x.id === p.id ? 'page' : undefined">{{ x.nombre }}</RouterLink>
      </nav>
      <div class="guia-in">
        <div class="guia-txt">
          <p class="guia-nombre">{{ p.nombre }} · {{ p.etiqueta }}</p>
          <h1 tabindex="-1" v-bind="cf(CONF[p.id])">{{ p.titular }}</h1>
          <p class="guia-lead">{{ p.descripcion }}</p>
          <div class="fila">
            <RouterLink to="/contacto" class="btn btn-cta">{{ DEMO_CTA }}</RouterLink>
            <RouterLink v-if="p.principal" to="/demo" class="btn btn-blanco">Ver la demo</RouterLink>
          </div>
        </div>
        <div class="guia-foto" :class="{ clara: p.imagen.startsWith('prod-') }"><Foto :n="p.imagen" sizes="(max-width: 900px) 100vw, 560px" eager /></div>
      </div>
    </section>

    <section class="mods" aria-labelledby="mods-t">
      <div class="mods-cab"><h2 id="mods-t">{{ primero.length ? 'Lo primero para usted' : 'Lo que hace por usted' }}</h2>
        <p>{{ primero.length ? `Ordenamos los módulos para su perfil: ${perfil.nombre}.` : 'Toque un módulo para ver el detalle.' }}</p></div>
      <div class="mods-lista">
        <details v-for="(m, i) in mods" :key="m.id" :open="i < 2" :class="{ destacado: primero.includes(m.id) }">
          <summary><span class="mods-ic"><Ic :n="m.icono" s="24" /></span><span><b v-bind="p.principal ? cf(m.confirm) : {}">{{ m.nombre }}</b><small>{{ m.corto }}</small></span><Ic n="plus" s="22" /></summary>
          <p>{{ m.texto }}</p>
          <ul class="checks"><li v-for="x in m.puntos" :key="x"><Ic n="check" s="18" /> {{ x }}</li></ul>
        </details>
      </div>
    </section>

    <section v-if="p.principal" class="planes" aria-labelledby="pl-t">
      <h2 id="pl-t" v-bind="cf('planes')">{{ C.planes.titulo }}</h2>
      <div class="planes-g">
        <article v-for="x in C.planes.items" :key="x.id" :class="{ suyo: perfil ? perfil.plan === x.id : x.destacado }">
          <p v-if="perfil?.plan === x.id" class="sello"><Ic n="check" s="16" /> Su punto de partida</p>
          <h3>{{ x.nombre }}</h3><p>{{ x.texto }}</p>
          <p v-if="x.incluye" class="planes-inc">{{ x.incluye }}</p>
          <ul class="checks"><li v-for="m in x.modulos" :key="m"><Ic n="check" s="18" /> {{ mod(m).nombre }}</li></ul>
        </article>
      </div>
      <p class="nota">{{ C.planes.nota }}</p>
    </section>
    <Cierre />
  </div>
</template>
