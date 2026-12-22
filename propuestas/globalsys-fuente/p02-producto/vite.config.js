import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Adds the Tailwind import to index.css at build time
const tailwindImport = {
  name: 'tailwind-import',
  enforce: 'pre',
  transform: (code, id) => (id.endsWith('/src/styles/index.css') ? '@import "tailwindcss";\n' + code : undefined),
}

export default defineConfig({
  base: '/propuestas/globalsys/p02-producto/',
  plugins: [tailwindImport, react(), tailwindcss()],
  build: { cssMinify: false, sourcemap: false },
  server: { host: '127.0.0.1', proxy: { '/propuestas/globalsys/shared': 'http://127.0.0.1:8000', '/propuestas/globalsys/logo': 'http://127.0.0.1:8000' } },
})
