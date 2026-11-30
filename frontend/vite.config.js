import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Em desenvolvimento, as chamadas /api vão para o backend
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
