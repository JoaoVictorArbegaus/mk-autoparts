/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // API do protótipo em uso real (DEC-028): `npm run dev` em ../api.
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8787', xfwd: true } } },
  preview: { proxy: { '/api': { target: 'http://127.0.0.1:8787', xfwd: true } } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
