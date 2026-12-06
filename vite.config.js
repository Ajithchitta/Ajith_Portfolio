import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps asset paths relative, so the build works on GitHub Pages
// (https://ajithchitta.github.io/Ajith_Portfolio/) and on any other static host.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 3000, open: true },
  preview: { port: 3000 },
});
