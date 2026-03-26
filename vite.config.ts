import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// API URL: use VITE_API_URL env var (for tunnel) or default to direct IP
const apiUrl = process.env.VITE_API_URL || 'http://192.168.91.229:8000'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react()
  ],
  server: {
    proxy: {
      '/api': {
        target: apiUrl,
        changeOrigin: true,
      },
    },
  },
})
