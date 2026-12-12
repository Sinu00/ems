import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: { port: 5173, strictPort: true },
  build: {
    // Split big libraries into their own files so the browser can cache them separately.
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router'],
          charts: ['recharts'],
          ui: ['radix-ui', 'lucide-react', 'sonner'],
          data: ['@tanstack/react-query', '@tanstack/react-table', 'axios', 'zod', 'react-hook-form'],
        },
      },
    },
  },
});
