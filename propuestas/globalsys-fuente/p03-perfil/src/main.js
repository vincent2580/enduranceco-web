import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'
import Ic from './components/Ic.vue'
import Foto from './components/Foto.vue'
import './style.css'

createApp(App).component('Ic', Ic).component('Foto', Foto).use(router).mount('#app')
