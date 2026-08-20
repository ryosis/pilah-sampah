import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Saat `npm run dev`, semua permintaan ke /api diteruskan ke FastAPI di port 8000.
// Jadi frontend tidak perlu tahu alamat backend dan tidak ada masalah CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
  build: { outDir: 'dist', sourcemap: false },
})
