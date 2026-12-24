import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  const publicEnv = loadEnv(mode, process.cwd(), 'VITE_');
  const apiBaseUrl = publicEnv.VITE_API_BASE_URL || '';
  if (mode === 'production') {
    let apiUrl;
    try { apiUrl = new URL(apiBaseUrl); } catch {
      throw new Error('VITE_API_BASE_URL must be supplied as an absolute production API URL');
    }
    if (apiUrl.protocol !== 'https:' || apiUrl.username || apiUrl.password ||
        /placeholder|replace|example/i.test(apiBaseUrl)) {
      throw new Error('VITE_API_BASE_URL must be a real HTTPS URL for production builds');
    }
  }
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': path.resolve(__dirname, './src') } },
    server: { port: 5173, strictPort: true },
    build: { rollupOptions: { output: { manualChunks: {
      'react-vendor': ['react', 'react-dom', 'react-router-dom'],
      charts: ['recharts'], icons: ['lucide-react'],
      forms: ['react-hook-form', 'zod', '@hookform/resolvers']
    } } } }
  };
});