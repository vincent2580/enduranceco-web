<script setup>
import { C, cf } from '../store.js'
import Clientes from '../components/Clientes.vue'
import Cierre from '../components/Cierre.vue'
const E = C.empresa
const cifras = ['anio', 'corretajes', 'paises'].map((id) => E.cifras.find((c) => c.id === id))
</script>
<template>
  <div>
    <section id="top" class="guia nos">
      <div class="guia-in">
        <div class="guia-txt"><h1 tabindex="-1">El corretaje es parte de la empresa desde sus inicios</h1><p class="guia-lead">{{ E.resumen }}</p></div>
        <div class="guia-foto"><Foto n="hero-portrait" sizes="(max-width: 900px) 100vw, 560px" eager /></div>
      </div>
    </section>
    <section class="cifras" aria-label="GlobalSys en cifras">
      <p v-for="c in cifras" :key="c.id"><b v-bind="cf(c.confirm)">{{ c.prefijo }}{{ c.valor }}{{ c.sufijo }}</b><span>{{ c.etiqueta }}</span></p>
      <p class="cifras-txt">{{ E.origen }}</p>
    </section>
    <section class="mision">
      <div><h2>Misión</h2><p>{{ E.mision }}</p></div>
      <div><h2>Visión</h2><p>{{ E.vision }}</p></div>
      <ul aria-label="Valores"><li v-for="v in E.valores" :key="v">{{ v }}</li></ul>
    </section>
    <Clientes todos />
    <section class="fabrica" aria-labelledby="fab-t">
      <div class="fabrica-cab"><Foto n="scene-fabrica" sizes="(max-width: 900px) 100vw, 720px" /><div><h2 id="fab-t">{{ C.sitio.tambien.titulo }}</h2><p>{{ C.sitio.tambien.texto }}</p></div></div>
      <ul><li v-for="s in C.servicios" :key="s.id"><Ic :n="s.icono" s="26" /><div><h3 v-bind="cf(s.confirm)">{{ s.nombre }}</h3><p>{{ s.corto }}</p></div></li></ul>
    </section>
    <Cierre />
  </div>
</template>
