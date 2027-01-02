import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Our own worker (src/sw.ts), because it also shows push notifications. It is served as /sw.js.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      // Registered in src/utils/pwa.ts. A new version waits until the person agrees to reload.
      injectRegister: null,
      registerType: 'prompt',
      includeAssets: [],
      injectManifest: {
        // The app's own files only. Other alphabets of the font are fetched when a page needs them.
        globPatterns: ['index.html', 'assets/*.{js,css}', 'assets/inter-latin-*.woff2', 'assets/bungee-latin-400-*.woff2'],
        rollupFormat: 'iife',
      },
      // Lets push notifications be tried with `npm run dev`. Nothing is cached there.
      devOptions: { enabled: true, type: 'module' },
      manifest: {
        id: '/',
        name: 'SquadUp',
        short_name: 'SquadUp',
        description: 'Build better habits. Grow together.',
        lang: 'en',
        start_url: '/dashboard',
        scope: '/',
        display: 'standalone',
        theme_color: '#00a63e',
        background_color: '#f8faf9',
        categories: ['lifestyle', 'productivity', 'health'],
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Add a habit', url: '/create-habit', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          { name: 'My habits', url: '/habits', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
