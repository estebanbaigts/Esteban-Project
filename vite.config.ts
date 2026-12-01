import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// Configuration Vite : React + alias "@" vers /src pour des imports lisibles.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Three.js et Rapier sont volumineux : on les isole dans leurs propres chunks
    // pour profiter du cache navigateur entre deux déploiements.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@dimforge/rapier')) return 'rapier'
          if (id.includes('node_modules/three')) return 'three'
        },
      },
    },
    chunkSizeWarningLimit: 2500,
  },
})
