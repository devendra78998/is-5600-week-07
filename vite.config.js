import { defineConfig } from 'vite'
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/products': 'http://localhost:3080',
      '/orders': 'http://localhost:3080',
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
  },
});