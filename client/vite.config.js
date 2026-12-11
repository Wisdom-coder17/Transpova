import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'lucide-vue-next': fileURLToPath(new URL('./src/icons/lucide-vue-next.js', import.meta.url))
    }
  },
  server: {
    port: 5173
  }
})
