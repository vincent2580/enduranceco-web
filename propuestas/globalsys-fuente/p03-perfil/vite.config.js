import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Shared kit tags stay out of the bundler: injected after the build at the <!--SHARED--> marker.
const SHARED = `<link rel="icon" href="/propuestas/globalsys/logo/l3-favicon.svg" type="image/svg+xml">
    <link rel="preload" href="/propuestas/globalsys/shared/fonts/rajdhani-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/propuestas/globalsys/shared/fonts/fonts.css">
    <link rel="stylesheet" href="/propuestas/globalsys/shared/brand/tokens.css">
    <script src="/propuestas/globalsys/shared/data/content.js" defer></script>`
const SHARED_END = `<script src="/propuestas/globalsys/shared/chrome/chrome.js" defer></script>
    <script src="/propuestas/globalsys/shared/confirm/confirm.js" data-form="#contact form" defer></script>`
const sharedTags = () => ({
  name: 'shared-tags',
  transformIndexHtml: {
    order: 'post',
    handler: (h) => {
      // content.js must run before the app module: keep it above the bundler's own tags.
      h = h.replace(/\s*<!--SHARED-->/, '')
      return h.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n    ${SHARED}`).replace('<!--SHARED-END-->', SHARED_END)
    },
  },
})

export default defineConfig({
  base: '/propuestas/globalsys/p03-perfil/',
  plugins: [vue({ template: { transformAssetUrls: { includeAbsolute: false } } }), sharedTags()],
  server: { port: 5193, strictPort: true, proxy: { '/propuestas/globalsys/shared': 'http://127.0.0.1:8000', '/propuestas/globalsys/logo': 'http://127.0.0.1:8000' } },
  build: { target: 'es2022', sourcemap: false },
})
