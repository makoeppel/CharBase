import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  ssr: { noExternal: ['vuetify'] },
  build: { ssr: 'test/ssr-entry.js', outDir: 'test/dist-ssr', emptyOutDir: true },
})