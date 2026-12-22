<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { C, estado, recomendacion as rec, respuesta, by, cf, reiniciarAsistente, DEMO_CTA } from '../store.js'
import Cierre from '../components/Cierre.vue'
const router = useRouter()
const necesidades = by(C.asistente.preguntas, 'necesidad')
const minus = (s) => s.charAt(0).toLowerCase() + s.slice(1)
const razones = computed(() => {
  const { r, plan, servicio } = rec.value
  return [
    { t: respuesta('tamano', r.tamano).nombre, d: `Plan ${plan.nombre}: ${minus(plan.texto)}`, c: 'planes' },
    r.aseguradoras === 'pocas'
      ? { t: `${respuesta('aseguradoras', r.aseguradoras).nombre} aseguradoras`, d: 'Su cartera reunida, con consulta por aseguradora.' }
      : { t: `${respuesta('aseguradoras', r.aseguradoras).nombre} aseguradoras`, d: 'Módulo Varias aseguradoras: un solo lugar para todas.', c: 'multi-aseguradora' },
    { t: respuesta('hoy', r.hoy).nombre, d: `${servicio.nombre}: ${minus(servicio.corto)}.`, c: servicio.confirm },
  ]
})
const otra = () => { reiniciarAsistente(); router.push('/asistente/1') }
</script>
<template>
  <div>
    <section id="top" class="reco">
      <div class="reco-carta">
        <p v-if="rec.ejemplo" class="sello">Ejemplo: aún no ha respondido las 3 preguntas</p>
        <h1 tabindex="-1">{{ rec.titulo }}</h1>
        <p class="reco-plan">Plan {{ rec.plan.nombre }} · {{ rec.perfil.nombre }}</p>
        <p>{{ rec.texto }}</p>
        <div class="fila">
          <RouterLink to="/contacto" class="btn btn-cta">{{ DEMO_CTA }}</RouterLink>
          <RouterLink v-if="rec.ejemplo" to="/asistente/1" class="btn btn-claro">Responder las preguntas</RouterLink>
          <button v-else type="button" class="btn btn-claro" @click="otra">{{ C.asistente.botones.reiniciar }}</button>
        </div>
        <p class="reco-nota">{{ rec.ejemplo ? C.asistente.aviso : `${C.asistente.aviso} Su solicitud ya lleva estas respuestas.` }}</p>
      </div>
      <div class="reco-foto"><Foto :n="rec.perfil.imagen" sizes="(max-width: 900px) 100vw, 480px" eager /></div>
    </section>

    <section class="porque" aria-labelledby="pq-t">
      <h2 id="pq-t">Por qué se lo recomendamos</h2>
      <dl><div v-for="z in razones" :key="z.t"><dt>{{ z.t }}</dt><dd><span v-bind="cf(z.c)">{{ z.d }}</span></dd></div></dl>
    </section>

    <section class="afinar" aria-labelledby="af-t">
      <h2 id="af-t">{{ necesidades.pregunta }}</h2>
      <p>Toque una opción y ajustamos por dónde empezar.</p>
      <div class="afinar-ops" role="group" aria-labelledby="af-t">
        <button v-for="o in necesidades.opciones" :key="o.id" type="button" :aria-pressed="estado.necesidad === o.id" @click="estado.necesidad = estado.necesidad === o.id ? null : o.id"><Ic :n="o.icono" s="22" /> {{ o.nombre }}</button>
      </div>
      <ol class="afinar-mods" aria-live="polite"><li v-for="(m, i) in rec.modulos" :key="m.id"><span>{{ i + 1 }}</span><Ic :n="m.icono" s="26" /><h3>{{ m.nombre }}</h3><p>{{ m.corto }}</p></li></ol>
    </section>
    <Cierre :asistente="false" />
  </div>
</template>
