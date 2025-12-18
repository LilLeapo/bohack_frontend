import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
  preview: {
    port: 4173
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // 将 React 相关库分离到单独的 chunk
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // 将 GSAP 动画库分离
          'gsap-vendor': ['gsap'],
          // 将表单相关库分离
          'form-vendor': ['react-hook-form', '@hookform/resolvers', 'zod'],
          // 将 framer-motion 分离
          'animation-vendor': ['framer-motion']
        }
      }
    },
    chunkSizeWarningLimit: 1000
  }
});
