import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  define: {
    // Hard-strip mock flag during production builds so Rollup eliminates all mock code
    ...(command === 'build' ? { 'import.meta.env.VITE_STORE_MOCKS': JSON.stringify('0') } : {}),
  },
}));
