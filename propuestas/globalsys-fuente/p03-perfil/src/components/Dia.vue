<script setup>
import { ref, computed } from 'vue'
import { C, perfil, mod } from '../store.js'
// "Hoy / Con GlobalSys": the same six moments of the day, flipped as one.
const con = ref(false)
const temas = computed(() => {
  const m = perfil.value?.modulos || []
  const peso = (id) => (m.indexOf(id) < 0 ? 99 : m.indexOf(id))
  return [...C.sin_con].sort((a, b) => peso(a.id) - peso(b.id))
})
</script>
<template>
  <section class="dia" :class="{ con }" aria-labelledby="dia-t">
    <div class="dia-cab">
      <h2 id="dia-t">Un día de trabajo,<br>antes y después</h2>
      <div class="palanca" role="group" aria-label="Comparar el día">
        <button type="button" :aria-pressed="!con" @click="con = false">Hoy</button>
        <button type="button" :aria-pressed="con" @click="con = true">Con GlobalSys</button>
        <span class="palanca-bola" aria-hidden="true"></span>
      </div>
    </div>
    <ul class="dia-lista" aria-live="polite">
      <li v-for="(t, i) in temas" :key="t.id" :style="{ '--i': i }">
        <span class="dia-ic"><Ic :n="con ? 'check' : mod(t.id).icono" s="22" /></span>
        <h3>{{ t.tema }}</h3>
        <p>{{ con ? t.con : t.sin }}</p>
      </li>
    </ul>
  </section>
</template>
