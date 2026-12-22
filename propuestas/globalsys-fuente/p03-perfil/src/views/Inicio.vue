<script setup>
import { ref } from 'vue'
import { C, estado, perfil, rutaPerfil, by, cf, DEMO_CTA } from '../store.js'
import { irConTransicion } from '../router.js'
import Dia from '../components/Dia.vue'
import Cierre from '../components/Cierre.vue'
import Clientes from '../components/Clientes.vue'
const fotos = ref([])
const elegir = (p, i) => irConTransicion(rutaPerfil(p.id), fotos.value[i]?.$el)
const hero = by(C.sitio.heroes, 'h3')
const runner = by(C.productos, 'runner')
const otros = ['insurisk', 'miweb'].map((id) => by(C.productos, id))
</script>
<template>
  <div>
    <section id="top" class="inicio">
      <div class="inicio-cab">
        <h1 tabindex="-1">Software para corredurías y&nbsp;agencias de&nbsp;seguros</h1>
        <RouterLink to="/contacto" class="btn btn-cta">{{ DEMO_CTA }}</RouterLink>
      </div>
      <div class="inicio-preg">
        <h2>¿Cómo trabaja usted?</h2>
        <p>{{ hero.texto }}</p>
      </div>
      <div class="eleccion">
        <button v-for="(p, i) in C.perfiles" :key="p.id" type="button" class="carta" :data-tono="p.id" :class="{ suya: estado.perfil === p.id }" @click="elegir(p, i)">
          <span class="carta-foto"><Foto :ref="(el) => (fotos[i] = el)" :n="p.imagen" sizes="(max-width: 720px) 130px, 460px" eager deco /></span>
          <span class="carta-txt">
            <span class="carta-frase">{{ p.corto }}</span>
            <span class="carta-nombre">{{ estado.perfil === p.id ? 'Su perfil: seguir con la guía' : p.nombre }}</span>
          </span>
          <span class="carta-ir"><Ic n="arrow-right" s="24" /></span>
        </button>
      </div>
      <RouterLink to="/asistente/1" class="duda">
        <Ic n="list-checks" s="24" /><span><b>¿No sabe por dónde empezar?</b> Responda 3 preguntas y reciba una recomendación.</span><Ic n="arrow-right" s="22" />
      </RouterLink>
    </section>

    <Dia />

    <section class="prods" aria-labelledby="prods-t">
      <div class="prods-principal">
        <div>
          <p v-if="perfil" class="sello"><Ic n="check" s="16" /> Recomendado para su perfil</p>
          <h2 id="prods-t">{{ runner.nombre }}</h2>
          <p class="prods-tit">{{ runner.titular }}</p>
          <p>{{ runner.descripcion }}</p>
          <div class="fila">
            <RouterLink to="/productos/runner" class="btn btn-indigo">Conocer Runner</RouterLink>
            <RouterLink to="/demo" class="enlace">Ver la demo <Ic n="arrow-right" s="18" /></RouterLink>
          </div>
        </div>
        <Foto :n="runner.imagen" />
      </div>
      <div class="prods-otros">
        <RouterLink v-for="p in otros" :key="p.id" :to="`/productos/${p.id}`" class="prod-mini">
          <span class="prod-mini-n">{{ p.nombre }}</span><span>{{ p.etiqueta }}</span><Ic n="arrow-right" s="22" />
        </RouterLink>
      </div>
    </section>

    <Clientes />
    <Cierre />
  </div>
</template>
