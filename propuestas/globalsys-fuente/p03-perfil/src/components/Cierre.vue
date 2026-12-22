<script setup>
import { computed } from 'vue'
import { perfil, DEMO_CTA } from '../store.js'
defineProps({ asistente: { type: Boolean, default: true } })
const t = computed(() => (perfil.value ? 'Véalo con un caso parecido al suyo' : 'Vea GlobalSys con su forma de trabajar'))
</script>
<template>
  <section class="cierre">
    <h2>{{ t }}</h2>
    <div class="fila">
      <RouterLink to="/contacto" class="btn btn-cta">{{ DEMO_CTA }}</RouterLink>
      <RouterLink v-if="asistente" to="/asistente/1" class="btn btn-claro">Responder 3 preguntas</RouterLink>
    </div>
  </section>
</template>
