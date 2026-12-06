import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  base: '/learn-crypto-slide/',
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        presentation: resolve(__dirname, 'presentation.html')
      }
    }
  }
})
