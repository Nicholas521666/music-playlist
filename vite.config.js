import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 开发时用根路径；打包到 GitHub Pages 时项目页子路径为 /music-playlist/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/music-playlist/' : '/',
  plugins: [vue()]
}))
