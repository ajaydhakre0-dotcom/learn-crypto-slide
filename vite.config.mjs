import { defineConfig } from 'vite'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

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
