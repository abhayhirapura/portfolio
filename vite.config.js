import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: globalThis.process?.env?.VITE_DEV_API || 'http://localhost:5001',
        changeOrigin: true,
      },
      '/uploads': {
        target: globalThis.process?.env?.VITE_DEV_API || 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('react-router')) return 'router';
          return undefined;
        },
      },
    },
  },
});
