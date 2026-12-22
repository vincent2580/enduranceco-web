<script setup>
import { C, perfil, by, cf } from '../store.js'
import Cierre from '../components/Cierre.vue'
const runner = by(C.productos, 'runner')
const otros = ['insurisk', 'miweb'].map((id) => by(C.productos, id))
const T = C.comparativa
const CONF = { insurisk: 'nombre-insurisk', miweb: 'miweb-alcance' }
</script>
<template>
  <div>
    <section id="top" class="cabeza">
      <h1 tabindex="-1">{{ perfil ? 'Para su perfil, empiece por Runner' : 'Un producto para cada forma de trabajar' }}</h1>
    </section>
    <section class="cat">
      <article class="cat-grande">
        <div>
          <p class="sello"><Ic n="check" s="16" /> {{ perfil ? `Recomendado: ${perfil.nombre}` : runner.etiqueta }}</p>
          <h2>{{ runner.nombre }}</h2>
          <p class="prods-tit">{{ runner.titular }}</p>
          <ul class="checks"><li v-for="b in runner.beneficios" :key="b"><Ic n="check" s="20" /> {{ b }}</li></ul>
          <RouterLink to="/productos/runner" class="btn btn-indigo">Conocer Runner</RouterLink>
        </div>
        <Foto :n="runner.imagen" eager />
      </article>
      <article v-for="p in otros" :key="p.id" class="cat-chica">
        <p class="cat-et">{{ p.etiqueta }}</p>
        <h2 v-bind="cf(CONF[p.id])">{{ p.nombre }}</h2>
        <p>{{ p.descripcion }}</p>
        <RouterLink :to="`/productos/${p.id}`" class="enlace">Conocer {{ p.nombre }} <Ic n="arrow-right" s="18" /></RouterLink>
      </article>
    </section>
    <section class="tabla-sec" aria-labelledby="cmp-t">
      <h2 id="cmp-t">{{ T.titulo }}</h2>
      <div class="tabla-caja" tabindex="0" role="region" aria-labelledby="cmp-t">
        <table>
          <thead><tr><th scope="col"><span class="sr">Función</span></th><th v-for="c in T.columnas" :key="c" scope="col">{{ by(C.productos, c).nombre }}</th></tr></thead>
          <tbody>
            <tr v-for="f in T.filas" :key="f.id"><th scope="row">{{ f.nombre }}</th>
              <td v-for="c in T.columnas" :key="c" :class="f[c]"><template v-if="f.textos">{{ f.textos[c] }}</template><template v-else><Ic v-if="f[c] === 'si'" n="check" s="18" /> {{ T.valores[f[c]] }}</template></td></tr>
          </tbody>
        </table>
      </div>
      <p class="nota">{{ T.nota }}</p>
    </section>
    <Cierre />
  </div>
</template>
