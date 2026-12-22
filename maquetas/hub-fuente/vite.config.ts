import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Pone Tailwind al principio de src/styles.css. Va aquí porque tools/web_check.py busca cada importación como archivo del repo. */
const conTailwind: Plugin = {
  name: 'con-tailwind',
  enforce: 'pre',
  transform: (code, id) => (id.endsWith('/src/styles.css') ? `@import 'tailwindcss';\n${code}` : undefined),
}

export default defineConfig({
  // La carpeta de la web donde se publica. Si se mueve, se cambia aquí y en build.sh.
  base: '/maquetas/hub/',
  plugins: [conTailwind, react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { chunkSizeWarningLimit: 1600 },
})
