import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Use local Laravel by default in dev; allow override with VITE_PROXY_TARGET
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://127.0.0.1:8000';
  const isHttps = proxyTarget.startsWith('https://');
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          secure: isHttps,
          rewrite: (path) => path.replace(/^\/api/, '/api'),
          configure: (proxy) => {
            proxy.on('error', (err, req) => {
              console.log('proxy error', err?.message, req?.url);
            });
            proxy.on('proxyReq', (proxyReq, req) => {
              console.log('[proxyReq]', req.method, req.url, '->', proxyTarget);
            });
            proxy.on('proxyRes', (proxyRes, req) => {
              console.log('[proxyRes]', proxyRes.statusCode, req.url);
            });
          },
        },
        '/storage': {
          target: proxyTarget,
          changeOrigin: true,
          secure: isHttps,
        }
      }
    }
  }
})
