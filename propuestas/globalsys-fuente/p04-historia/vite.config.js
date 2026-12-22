import { defineConfig } from 'vite';
export default defineConfig({
  base: '/propuestas/globalsys/p04-historia/',
  server: { port: 5194, strictPort: true, proxy: { '/propuestas/globalsys/shared': 'http://127.0.0.1:8000', '/propuestas/globalsys/logo': 'http://127.0.0.1:8000' } },
  build: { cssMinify: false, assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});
