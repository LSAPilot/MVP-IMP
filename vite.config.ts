import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Fully static, client-only SPA. Deploybar auf Vercel mit dem Vite-Preset.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
