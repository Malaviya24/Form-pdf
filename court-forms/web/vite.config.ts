import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['fonts/*', 'icons/*'],
      manifest: {
        id: '/',
        name: 'Court Forms – કોર્ટ અને સરકારી ફોર્મ્સ',
        short_name: 'Court Forms',
        description: 'Prepare ready-to-submit Gujarat court, Janseva, affidavit, ration & land form PDFs completely offline on your device.',
        theme_color: '#ffffff',
        background_color: '#f8f9fa',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/?source=pwa',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
        shortcuts: [
          { name: 'All Forms', short_name: 'Forms', url: '/all-forms' },
          { name: 'PDF & Photo Tools', short_name: 'Tools', url: '/tools' },
          { name: 'My Created PDFs', short_name: 'My PDFs', url: '/my-pdfs' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,ttf}'],
        navigateFallbackDenylist: [/^\/api\//, /^\/downloads\//, /\.apk$/i],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/api\/cdn\/pdfs\/.*\/blank\.pdf$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'court-forms-blank-pdfs',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /\/api\/(forms|categories|tools|stats)/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'court-forms-catalog-api',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
});
