import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development, any request to /api is forwarded to the Express server.
// This means the React code can simply call fetch('/api/issues').
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
