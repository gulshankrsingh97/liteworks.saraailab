import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react({
    jsxRuntime: 'automatic'
  })],
  base: './',
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    exclude: ['p5', 'p5.sound']
  }
})
