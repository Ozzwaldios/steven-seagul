import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 5174,
    proxy: {
      '/ws': {
        target: 'ws://localhost:3847',
        ws: true,
      },
    },
  },
})
