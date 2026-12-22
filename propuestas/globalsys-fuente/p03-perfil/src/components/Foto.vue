<script setup>
import { computed } from 'vue'
import { img } from '../store.js'
const props = defineProps({ n: String, sizes: { type: String, default: '(max-width: 720px) 100vw, 640px' }, eager: Boolean, deco: Boolean })
const i = computed(() => img(props.n))
</script>
<template>
  <img :src="i.src_1024" :srcset="`${i.src_640} 640w, ${i.src_1024} 1024w`" :sizes="sizes" :width="i.w" :height="i.h"
    :alt="deco ? '' : i.alt" :loading="eager ? 'eager' : 'lazy'" decoding="async">
</template>
