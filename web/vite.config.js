import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// La logique métier est partagée avec l'app React Native : ../mobile/src/budget.js
const shared = fileURLToPath(new URL('../mobile/src', import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@shared': shared } },
  server: { host: true, fs: { allow: ['..'] } },
})
