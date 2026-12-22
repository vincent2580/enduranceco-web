<script setup>
import { C, estado, rutaPerfil } from '../store.js'
import { irConTransicion } from '../router.js'
</script>
<template>
  <div class="cambio" role="group" aria-label="Cambiar de perfil">
    <button v-for="p in C.perfiles" :key="p.id" type="button" :aria-pressed="p.id === estado.perfil" @click="irConTransicion(rutaPerfil(p.id))">
      <Ic :n="p.icono" s="20" /><span>{{ p.corto }}</span>
    </button>
  </div>
</template>
