<script setup>
import { computed, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { C, estado, perfil, PREGUNTAS } from '../store.js'
const route = useRoute(); const router = useRouter()
const n = computed(() => Number(route.params.n))
const q = computed(() => PREGUNTAS[n.value - 1])
const sig = () => (n.value < 3 ? `/asistente/${n.value + 1}` : '/resultado')
const elegir = (id) => { estado[q.value.id] = id; router.push(sig()) }
watch(n, () => nextTick(() => document.querySelector('.asis h1')?.focus({ preventScroll: true })))
</script>
<template>
  <section id="top" class="asis">
    <div class="asis-foto" aria-hidden="true"><Foto :key="q.imagen" :n="q.imagen" sizes="(max-width: 900px) 200px, 480px" eager deco /></div>
    <div class="asis-q">
      <ol class="asis-pasos" :aria-label="`Pregunta ${n} de 3`">
        <li v-for="i in 3" :key="i" :class="{ on: i === n, ok: i < n }"><RouterLink v-if="i < n" :to="`/asistente/${i}`" :aria-label="`Volver a la pregunta ${i}`">{{ i }}</RouterLink><span v-else>{{ i }}</span></li>
      </ol>
      <div :key="n" class="asis-cuerpo">
        <h1 tabindex="-1">{{ q.pregunta }}</h1>
        <p class="asis-ayuda">{{ q.ayuda }}</p>
        <div class="asis-ops" role="group" :aria-label="q.pregunta">
          <button v-for="o in q.opciones" :key="o.id" type="button" :aria-pressed="estado[q.id] === o.id" @click="elegir(o.id)">
            <span class="asis-ic"><Ic :n="o.icono" s="28" /></span>
            <span><b>{{ o.nombre }}</b><small v-if="o.ayuda">{{ o.ayuda }}</small></span>
            <Ic n="arrow-right" s="22" />
          </button>
        </div>
      </div>
      <div class="asis-pie">
        <RouterLink :to="n > 1 ? `/asistente/${n - 1}` : '/'" class="enlace"><Ic n="arrow-left" s="18" /> {{ C.asistente.botones.atras }}</RouterLink>
        <RouterLink v-if="estado[q.id]" :to="sig()" class="enlace">{{ C.asistente.botones.siguiente }} <Ic n="arrow-right" s="18" /></RouterLink>
      </div>
      <p class="aviso-mini"><template v-if="perfil">Respondemos pensando en su perfil: {{ perfil.nombre }}. </template>Demo: sus respuestas no se envían a nadie.</p>
    </div>
  </section>
</template>
