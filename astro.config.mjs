import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  // Hover pe page prefetch → click pe INSTANT load (app-like smoothness)
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    plugins: [tailwindcss()],
    server: {
      // Allow e2b/preview sandbox hosts (e.g. https://4321-xxx.e2b.app)
      allowedHosts: ['.e2b.app'],
    },
    preview: {
      allowedHosts: ['.e2b.app'],
    },
  },
});
