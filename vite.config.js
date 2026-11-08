import { defineConfig } from 'vite';
// base './' : aynı derleme web, Capacitor (mobil) ve Electron (masaüstü) içinde çalışır.
export default defineConfig({ base: './', build: { outDir: 'dist', target: 'es2020', assetsInlineLimit: 0 } });
