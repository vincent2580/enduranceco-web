<script setup>
import * as L from './iconos.js'
const props = defineProps({ n: { type: String, required: true }, s: { type: [Number, String], default: 24 } })
const pascal = (x) => x.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('')
</script>
<template><component :is="L[pascal(props.n)] || L.Check" :size="Number(s)" :stroke-width="2" aria-hidden="true" class="ic" /></template>
