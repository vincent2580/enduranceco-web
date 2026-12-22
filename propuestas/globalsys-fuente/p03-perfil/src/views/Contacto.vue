<script setup>
import { reactive, ref, computed, nextTick } from 'vue'
import { C, estado, perfil, resumenRespuestas, cf, DEMO_CTA } from '../store.js'
const K = C.contacto; const F = K.formulario
const v = reactive(Object.fromEntries(F.campos.map((c) => [c.id, ''])))
v.perfil = estado.perfil || ''
const extra = computed(() => resumenRespuestas.value.filter((x) => x.k !== 'Perfil'))
const err = reactive({}); const listo = ref(false)
const revisar = (c) => {
  const x = v[c.id].trim()
  err[c.id] = c.requerido && !x ? F.error_requerido : c.tipo === 'email' && x && !/^\S+@\S+\.\S{2,}$/.test(x) ? F.error_email : ''
  return !err[c.id]
}
const enviar = async () => {
  const mal = F.campos.filter((c) => !revisar(c))
  await nextTick()
  if (mal.length) return document.getElementById(`f-${mal[0].id}`)?.focus()
  listo.value = true
  await nextTick()
  document.getElementById('ok-t')?.focus({ preventScroll: true })
  document.querySelector('.form.ok')?.scrollIntoView({ behavior: 'instant', block: 'start' })
}
</script>
<template>
  <section id="contact" class="contacto">
    <div class="contacto-txt">
      <h1 tabindex="-1">{{ F.titulo }}</h1>
      <p class="guia-lead">{{ F.texto }}</p>
    </div>
    <div class="contacto-dir">
      <address>
        <a class="contacto-mail" :href="`mailto:${K.correo}`"><Ic n="mail" s="22" /> {{ K.correo }}</a>
        <div v-for="o in K.oficinas" :key="o.id"><b>{{ o.pais }}</b><span>{{ o.razon_social }}</span><span>{{ o.direccion }}</span><a :href="o.tel_href" v-bind="cf(o.confirm)">{{ o.telefono }}</a></div>
      </address>
      <p class="nota"><span v-bind="cf('horario')">{{ K.horario.texto }}</span></p>
    </div>
    <div v-if="listo" class="form ok">
      <span class="ok-ic"><Ic n="check" s="34" /></span>
      <h2 id="ok-t" tabindex="-1">Demo: no se ha enviado nada</h2>
      <p>{{ F.exito_texto }}</p>
      <button type="button" class="btn btn-claro" @click="listo = false">Volver al formulario</button>
    </div>
    <form v-else class="form" novalidate @submit.prevent="enviar">
      <div v-if="extra.length" class="form-resp"><b>Su solicitud ya lleva sus respuestas</b>
        <ul><li v-for="x in extra" :key="x.k"><Ic n="check" s="18" /><span>{{ x.k }}: <strong>{{ x.v }}</strong></span></li></ul></div>
      <div v-for="c in F.campos" :key="c.id" class="campo" :class="[`c-${c.id}`, { mal: err[c.id] }]">
        <label :for="`f-${c.id}`">{{ c.etiqueta }}<span v-if="!c.requerido"> (opcional)</span></label>
        <select v-if="c.tipo === 'select'" :id="`f-${c.id}`" v-model="v[c.id]" required :aria-invalid="!!err[c.id]" :aria-describedby="err[c.id] ? `e-${c.id}` : undefined" @change="revisar(c)"><option value="" disabled>Elija una opción</option><option v-for="p in C.perfiles" :key="p.id" :value="p.id">{{ p.nombre }}</option></select>
        <textarea v-else-if="c.tipo === 'textarea'" :id="`f-${c.id}`" v-model="v[c.id]" rows="3"></textarea>
        <input v-else :id="`f-${c.id}`" v-model="v[c.id]" :type="c.tipo" :autocomplete="c.autocomplete" :required="c.requerido" :aria-invalid="!!err[c.id]" :aria-describedby="err[c.id] ? `e-${c.id}` : undefined" @input="err[c.id] && revisar(c)">
        <p v-if="err[c.id]" :id="`e-${c.id}`" class="error">{{ err[c.id] }}</p>
      </div>
      <button type="submit" class="btn btn-cta">{{ DEMO_CTA }}</button>
      <p class="nota">Demo: este formulario no envía ni guarda datos.</p>
    </form>
  </section>
</template>
