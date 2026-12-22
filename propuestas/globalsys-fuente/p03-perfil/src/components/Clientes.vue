<script setup>
import { C, cf } from '../store.js'
defineProps({ todos: Boolean })
const corr = C.clientes.items.filter((c) => c.destacar)
const otros = C.clientes.items.filter((c) => !c.destacar && c.tipo !== 'Por confirmar')
</script>
<template>
  <section class="clientes" aria-labelledby="cli-t">
    <h2 id="cli-t" v-bind="cf('clientes')">{{ C.clientes.titulo }}</h2>
    <ul class="cli-grandes"><li v-for="c in corr" :key="c.id">{{ c.nombre }}</li></ul>
    <template v-if="todos">
      <h3>También cooperativas de seguros</h3>
      <ul class="cli-chicos"><li v-for="c in otros" :key="c.id">{{ c.nombre }}</li></ul>
    </template>
  </section>
</template>
