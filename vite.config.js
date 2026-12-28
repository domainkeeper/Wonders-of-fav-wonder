import { defineConfig } from 'vite';

// Relative base so the built site can be dropped on any static host or opened
// from a sub-folder without rewriting asset URLs.
export default defineConfig({
  base: './',
  server: { host: true },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
});
