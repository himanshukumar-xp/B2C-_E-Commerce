import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The frontend calls relative /api URLs. In local dev/preview Vite forwards
// them to the backend on port 5000; on Vercel the rewrite in vercel.json
// sends /api/* to the backend serverless function instead.
const apiProxy = {
  '/api': 'http://localhost:5000',
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: apiProxy,
  },
  preview: {
    proxy: apiProxy,
  },
})
