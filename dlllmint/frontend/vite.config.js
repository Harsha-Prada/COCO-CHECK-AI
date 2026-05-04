import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Development server configuration
  server: {
    port: 5173,
    strictPort: false,
    host: true, // Listen on all addresses
  },
  
  // Build configuration
  build: {
    outDir: 'dist',
    sourcemap: false, // Set to true for debugging production issues
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor code for better caching
          'react-vendor': ['react', 'react-dom'],
        },
      },
    },
  },
  
  // Environment variables are automatically loaded from .env files
  // Vite exposes env variables that start with VITE_ to your client code
  // No additional configuration needed!
})