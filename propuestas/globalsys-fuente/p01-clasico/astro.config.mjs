import { defineConfig } from 'astro/config';

export default defineConfig({
  base: '/propuestas/globalsys/p01-clasico/',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  vite: {
    build: { cssMinify: false },
    server: { proxy: { '/propuestas/globalsys/shared': 'http://127.0.0.1:8000', '/propuestas/globalsys/logo': 'http://127.0.0.1:8000' } },
  },
});
