import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the same build works locally and under a GitHub Pages project path.
  base: './',
  plugins: [react(), tailwindcss()],
})
