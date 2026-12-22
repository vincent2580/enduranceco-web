<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { C, perfil, by } from '../store.js'
import Cierre from '../components/Cierre.vue'
const D = C.demo
const route = useRoute()
const paso = ref(0)
const pasos = D.guion.pasos
const pol = by(D.polizas, D.guion.poliza)
const enviado = ref(false)
const ir = (i) => { paso.value = i; if (i === 3) enviado.value = true; if (i < 2) enviado.value = false }

const PRIMERA = { independiente: 'renovaciones', agencia: 'siniestros', red: 'resumen' }
const vista = computed(() => route.params.vista || (perfil.value ? PRIMERA[perfil.value.id] : 'resumen'))
const vencen = D.polizas.filter((p) => p.estado === 'por-vencer')
const avisos = ref([])
const toast = ref('')
let t
const avisar = (p) => {
  if (!avisos.value.includes(p.id)) avisos.value.push(p.id)
  toast.value = `Demo: no se ha enviado nada. Así se avisaría a ${p.cliente}.`
  clearTimeout(t); t = setTimeout(() => (toast.value = ''), 4200)
}
watch(vista, () => (toast.value = ''))
// A direct link to a board view (#/demo/siniestros) opens on the board, not on the guided tour.
onMounted(async () => {
  if (!route.params.vista) return
  const ir = () => document.getElementById('tablero')?.scrollIntoView({ behavior: 'instant', block: 'start' })
  let tocado = false
  const marca = () => { tocado = true }
  for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, marca, { once: true, passive: true })
  await nextTick(); await document.fonts?.ready
  ir()
  // Again once the shared top strip has taken its height and the entrance animation is over.
  setTimeout(() => { if (!tocado) ir() }, 420)
})
const centrarTab = async () => {
  await nextTick()
  const a = document.querySelector('.tabs [aria-current]')
  if (a) a.parentElement.scrollLeft = a.offsetLeft - (a.parentElement.clientWidth - a.offsetWidth) / 2
}
watch(vista, centrarTab)
onMounted(async () => { await document.fonts?.ready; centrarTab() })
const maxCobro = Math.max(...D.cobros.map((c) => c.monto))
const estilo = (v) => ({ '--e': `var(${v}-text)`, '--e1': `var(${v}-100)`, '--eb': `var(${v})` })
</script>
<template>
  <div>
    <section id="top" class="cabeza demo-cab">
      <p class="sello">Demo — datos ficticios</p>
      <h1 tabindex="-1">{{ D.guion.titulo }}</h1>
    </section>

    <section class="guion" aria-label="Recorrido guiado">
      <ol class="guion-pasos">
        <li v-for="(s, i) in pasos" :key="s.id" :class="{ on: i === paso, ok: i < paso }">
          <button type="button" :aria-current="i === paso ? 'step' : undefined" @click="ir(i)"><span>{{ i + 1 }}</span><b>{{ s.titulo }}</b></button>
          <p v-if="i === paso">{{ s.texto }}</p>
        </li>
      </ol>
      <div class="guion-esc">
        <p class="guion-mov"><b>{{ pasos[paso].titulo }}.</b> {{ pasos[paso].texto }}</p>
        <div :key="paso" class="ficha" aria-live="polite">
          <div class="ficha-cab"><Ic n="car" s="28" /><div><b>{{ pol.cliente }}</b><small>{{ pol.ramo_label }} · {{ pol.numero }}</small></div><span class="est" :style="estilo(pol.estado_var)">{{ paso === 3 ? 'Aviso registrado' : pol.dias_label }}</span></div>
          <template v-if="paso === 0"><p class="ficha-gr">Vence el {{ pol.vence_label }}</p><p>{{ D.tareas[0].texto }}</p></template>
          <dl v-else-if="paso === 1" class="ficha-dl">
            <div><dt>Aseguradora</dt><dd>{{ pol.aseguradora_label }}</dd></div><div><dt>Prima</dt><dd>{{ pol.prima_label }}</dd></div>
            <div><dt>Comisión</dt><dd>{{ pol.comision_label }}</dd></div><div><dt>Documento</dt><dd>{{ D.documentos[0].nombre }}</dd></div>
          </dl>
          <p v-else-if="paso === 2" class="ficha-msj">{{ pasos[2].mensaje }}</p>
          <ul v-else class="ficha-reg"><li><Ic n="check" s="20" /> Aviso de renovación a {{ pol.cliente }}</li><li><Ic n="calendar-clock" s="20" /> {{ D.fecha_label }}</li><li><Ic n="user-round" s="20" /> {{ pol.ejecutivo }}</li></ul>
          <button v-if="paso < 3" type="button" class="btn btn-indigo" @click="ir(paso + 1)">{{ ['Abrir la ficha', 'Preparar el aviso', 'Enviar el aviso'][paso] }} <Ic :n="paso === 2 ? 'send' : 'arrow-right'" s="18" /></button>
          <template v-else><p class="ficha-fin">{{ D.guion.final }} Demo: no se ha enviado nada.</p><button type="button" class="btn btn-claro" @click="ir(0)"><Ic n="rotate-ccw" s="18" /> Repetir</button></template>
        </div>
      </div>
    </section>

    <section id="tablero" class="tablero" aria-labelledby="tab-t">
      <div class="tablero-cab"><h2 id="tab-t">{{ perfil && !route.params.vista ? 'El tablero, abierto en lo que más le importa' : 'Explore el tablero' }}</h2><p><span class="sello">Demo — datos ficticios</span> {{ D.fecha_label }} · {{ D.usuario.nombre }}</p></div>
      <nav class="tabs" aria-label="Vistas del tablero">
        <RouterLink v-for="m in D.menu" :key="m.id" :to="`/demo/${m.id}`" :aria-current="m.id === vista ? 'page' : undefined"><Ic :n="m.icono" s="20" /> {{ m.nombre }}</RouterLink>
      </nav>
      <div class="panel" :key="vista">
        <template v-if="vista === 'resumen'">
          <ul class="kpis"><li v-for="k in D.kpis" :key="k.id" :style="k.color_var ? estilo(k.color_var) : {}"><b>{{ k.valor_label }}</b><span>{{ k.etiqueta }}</span><small v-if="k.nota">{{ k.nota }}</small></li></ul>
          <div class="panel-2">
            <div><h3>Pólizas por aseguradora</h3><ul class="barras"><li v-for="a in D.por_aseguradora" :key="a.id"><span>{{ a.nombre }}</span><i><u :style="{ width: (a.polizas / D.por_aseguradora[0].polizas) * 100 + '%' }"></u></i><b>{{ a.polizas }}</b></li></ul></div>
            <div><h3>Tareas del equipo</h3><ul class="tareas"><li v-for="g in D.tareas" :key="g.id"><b>{{ g.texto }}</b><span>{{ g.responsable }} · {{ g.cuando }}</span></li></ul></div>
          </div>
        </template>
        <template v-else-if="vista === 'polizas'">
          <ul class="filas"><li v-for="p in D.polizas" :key="p.id"><div><b>{{ p.cliente }}</b><small>{{ p.numero }} · {{ p.ramo_label }}</small></div><span class="f-seg">{{ p.aseguradora_label }}</span><span>{{ p.vence_label }}</span><span class="f-num">{{ p.prima_label }}</span><span class="est" :style="estilo(p.estado_var)">{{ p.estado_label }}</span></li></ul>
          <p class="nota">{{ D.tabla_nota }}</p>
        </template>
        <template v-else-if="vista === 'renovaciones'">
          <ul class="filas ren"><li v-for="p in vencen" :key="p.id"><div><b>{{ p.cliente }}</b><small>{{ p.ramo_label }} · {{ p.aseguradora_label }}</small></div><span class="est" :style="estilo(p.estado_var)">{{ p.dias_label }}</span><span class="f-num">{{ p.prima_label }}</span>
            <button type="button" class="btn-mini" :class="{ hecho: avisos.includes(p.id) }" @click="avisar(p)" :aria-label="`Enviar aviso a ${p.cliente}`"><Ic :n="avisos.includes(p.id) ? 'check' : 'send'" s="16" /> {{ avisos.includes(p.id) ? 'Avisado' : 'Enviar aviso' }}</button></li></ul>
          <p class="nota">Muestra de {{ vencen.length }} de {{ D.kpis[1].valor_label }} pólizas que vencen en 30 días</p>
        </template>
        <template v-else-if="vista === 'cobros'">
          <p class="panel-gr"><b>{{ D.kpis[2].valor_label }}</b> {{ D.kpis[2].etiqueta.toLowerCase() }}</p>
          <ul class="barras gruesas"><li v-for="c in D.cobros" :key="c.id"><span>{{ c.nombre }}</span><i><u :style="{ width: (c.monto / maxCobro) * 100 + '%', background: `var(${c.color_var})` }"></u></i><b>{{ c.monto_label }}</b></li></ul>
        </template>
        <template v-else-if="vista === 'siniestros'">
          <ul class="sin"><li v-for="s in D.siniestros" :key="s.id"><div class="sin-cab"><div><b>{{ s.tipo }}</b><small>{{ s.cliente }} · {{ s.ramo_label }}</small></div><span class="est" :style="estilo(s.estado_var)">{{ s.estado_label }}</span></div>
            <ol class="sin-pasos" :aria-label="`Etapa ${s.etapa} de 5: ${s.etapa_label}`"><li v-for="n in 5" :key="n" :class="{ ok: n <= s.etapa }"></li></ol>
            <p><b>{{ s.etapa_label }}.</b> {{ s.siguiente }}. <span>Responsable: {{ s.ejecutivo }}</span></p></li></ul>
        </template>
        <template v-else>
          <ul class="filas docs"><li v-for="d in D.documentos" :key="d.id"><Ic n="file-text" s="26" /><div><b>{{ d.nombre }}</b><small>{{ d.cliente }}</small></div><span>{{ d.tipo }}</span><span>{{ d.fecha_label }}</span></li></ul>
        </template>
        <p class="panel-aviso">{{ D.aviso }}</p>
      </div>
      <div class="toast" role="status"><p v-if="toast">{{ toast }}</p></div>
    </section>
    <Cierre />
  </div>
</template>
