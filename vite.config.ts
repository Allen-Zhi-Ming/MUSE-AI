import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import electron from 'vite-plugin-electron/simple';
import { notBundle } from 'vite-plugin-electron/plugin';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const isVercel = process.env.VERCEL === '1';
  return {
    base: './', // IMPORTANT for Electron to load local files
    plugins: [
      react(), 
      tailwindcss(),
      !isVercel && electron({
        main: {
          entry: 'electron/main.ts',
          vite: {
            plugins: [notBundle()],
          },
        },
        preload: {
          input: 'electron/preload.ts',
          vite: {
            plugins: [notBundle()],
          },
        },
      }),
    ].filter(Boolean),
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-markdown': ['react-markdown', 'remark-gfm'],
          },
        },
      },
      chunkSizeWarningLimit: 600,
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
