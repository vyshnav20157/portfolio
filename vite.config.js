import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

// BASE_PATH is set by the GitHub Pages workflow (e.g. "/portfolio/").
// Vercel and custom domains serve from the root, so it defaults to "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        facts: resolve(__dirname, 'facts.html'),
      },
    },
  },
})
