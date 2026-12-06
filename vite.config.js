import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const root = __dirname;
const pages = {
  index: 'index.html',
  mainHome: 'main/home/index.html',
  kindergarten: 'kindergarten/index.html',
  elementary: 'elementary/index.html',
  secondary: 'secondary/index.html',
  price: 'price/index.html',
  login: 'login/index.html',
  class: 'class/index.html',
};

export default defineConfig({
  plugins: [react()],
  // '/' normally; GitHub Pages project sites live under '/<repo>/' (set by the deploy workflow)
  base: process.env.BASE_PATH || '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(root, v)])),
    },
  },
});
