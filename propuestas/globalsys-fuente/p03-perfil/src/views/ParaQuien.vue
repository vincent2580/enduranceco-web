<script setup>
import { C, estado, rutaPerfil, cf } from '../store.js'
import { irConTransicion } from '../router.js'
import Cierre from '../components/Cierre.vue'
const elegir = (p, e) => irConTransicion(rutaPerfil(p.id), e.currentTarget.closest('article').querySelector('img'))
</script>
<template>
  <div>
    <section id="top" class="cabeza">
      <h1 tabindex="-1">Tres formas de trabajar, tres puntos de partida</h1>
      <p>Elija la suya y todo el sitio se adapta a usted.</p>
    </section>
    <section class="tres">
      <article v-for="p in C.perfiles" :key="p.id" :data-tono="p.id" :class="{ suya: p.id === estado.perfil }">
        <Foto :n="p.imagen" sizes="(max-width: 900px) 100vw, 420px" eager />
        <h2>{{ p.corto }}</h2>
        <p class="tres-n">{{ p.nombre }}</p>
        <ul class="tres-d"><li v-for="d in p.dolores" :key="d">{{ d }}</li></ul>
        <ul class="tres-r"><li v-for="(r, i) in p.resultados" :key="r"><Ic n="check" s="20" /><span v-bind="p.id === 'red' ? cf([null, 'comisiones-productor', 'red-consolidada'][i]) : {}">{{ r }}</span></li></ul>
        <button type="button" class="btn btn-indigo" @click="elegir(p, $event)">Ver mi guía</button>
      </article>
    </section>
    <Cierre />
  </div>
</template>
