import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const apiPort = mode === 'demo' ? 4002 : 4001
  return {
    server: {
      proxy: { '/api': { target: 'http://127.0.0.1:' + apiPort, changeOrigin: false } }
    }
  }
})
