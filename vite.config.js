import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // In dev, forward /api to the Express server (npm run dev:server).
  server: { proxy: { '/api': 'http://localhost:3101' } },
})
