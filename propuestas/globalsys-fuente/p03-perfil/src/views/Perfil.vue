<script setup>
import { computed } from 'vue'
import { C, perfil, by, mod, cf, DEMO_CTA } from '../store.js'
import CambioPerfil from '../components/CambioPerfil.vue'
import Dia from '../components/Dia.vue'
import Cierre from '../components/Cierre.vue'
const FAQ = { independiente: ['instalar', 'excel', 'movil'], agencia: ['permisos', 'renovaciones', 'soporte'], red: ['sucursales', 'aseguradoras', 'medida'] }
const p = computed(() => perfil.value || C.perfiles[0])
const plan = computed(() => by(C.planes.items, p.value.plan))
const producto = computed(() => by(C.productos, p.value.producto))
const faqs = computed(() => FAQ[p.value.id].map((id) => by(C.faqs, id)))
const usados = computed(() => new Set(p.value.modulos.map((m) => mod(m).confirm).filter(Boolean)))
</script>
<template>
  <div>
    <section id="top" class="guia">
      <CambioPerfil />
      <div class="guia-in">
        <div class="guia-txt">
          <p class="guia-nombre">{{ p.nombre }}</p>
          <h1 tabindex="-1">{{ p.titular }}</h1>
          <p class="guia-lead">{{ p.texto }}</p>
          <div class="fila">
            <RouterLink to="/contacto" class="btn btn-cta">{{ DEMO_CTA }}</RouterLink>
            <RouterLink to="/demo" class="btn btn-blanco">Ver la demo</RouterLink>
          </div>
        </div>
        <div class="guia-foto"><Foto :n="p.imagen" sizes="(max-width: 900px) 100vw, 560px" eager /></div>
      </div>
    </section>

    <section class="dolor" aria-labelledby="dolor-t">
      <h2 id="dolor-t">¿Le suena?</h2>
      <ol>
        <li v-for="(d, i) in p.dolores" :key="d">
          <p class="dolor-hoy">{{ d }}</p>
          <span class="dolor-flecha" aria-hidden="true"><Ic n="arrow-right" s="24" /></span>
          <p class="dolor-res"><Ic n="check" s="24" /><span v-bind="p.id === 'red' && i === 2 ? cf('red-consolidada') : {}">{{ p.resultados[i] }}</span></p>
        </li>
      </ol>
    </section>

    <Dia />

    <section class="punto" aria-labelledby="punto-t">
      <div class="punto-cab">
        <h2 id="punto-t">Su punto de partida: {{ producto.nombre }}</h2>
        <p><b v-bind="cf('planes')">Plan {{ plan.nombre }}.</b> {{ plan.texto }}</p>
        <RouterLink :to="`/productos/${producto.id}`" class="btn btn-indigo">{{ p.cta }}</RouterLink>
      </div>
      <ul class="punto-mods">
        <li v-for="m in p.modulos.map(mod)" :key="m.id"><Ic :n="m.icono" s="26" /><div><h3 v-bind="usados.has(m.confirm) ? cf(m.confirm) : {}">{{ m.nombre }}</h3><p>{{ m.corto }}</p></div></li>
      </ul>
    </section>

    <section class="dudas" aria-labelledby="dudas-t">
      <h2 id="dudas-t">Preguntas frecuentes</h2>
      <div><details v-for="(f, i) in faqs" :key="f.id" :open="i === 0"><summary>{{ f.p }}<Ic n="plus" s="22" /></summary><p v-bind="usados.has(f.confirm) ? {} : cf(f.confirm)">{{ f.r }}</p></details></div>
    </section>
    <Cierre />
  </div>
</template>
