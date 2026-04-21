import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls to the FastAPI backend during development.
    // Instead of writing full URLs in the frontend, we just call /auth/login etc.
    proxy: {
      '/auth': 'http://localhost:8000',
      '/transactions': 'http://localhost:8000',
      '/analytics': 'http://localhost:8000',
    },
  },
})
