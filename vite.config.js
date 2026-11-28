import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  // 生产部署在 /wy-poster/ 子路径；开发时仍从根路径访问
  base: mode === 'production' ? '/wy-poster/' : '/',
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5188,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5189',
        changeOrigin: true
      }
    }
  }
}))
