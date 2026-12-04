
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  devtools: {
    apply: 'serve',
  },

  plugins: [react()],

  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    globals: false,
    css: true,
    clearMocks: true,
    restoreMocks: true,
  },
});
