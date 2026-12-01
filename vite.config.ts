import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

// dev 专用的 mock 接口：拦截 /api/users，直接返回 JSON。
// 没有它，dev server 会把 /api/users 当成页面路由做 SPA 回退，返回 index.html（200 + HTML），
// 组件再对 HTML 调 .json() 就会报 "Unexpected token '<' ... is not valid JSON"。
// 只在 pnpm dev 时生效：测试用的是 vitest.config.ts（会覆盖本文件），而且测试里自己 stub 了 fetch。
function mockApi(): Plugin {
  return {
    name: 'mock-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/users', (_req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify([
          { id: 1, name: 'Alice' },
          { id: 2, name: 'Bob' },
          { id: 3, name: 'Carol' },
        ]))
      })
    },
  }
}

// 开发 / 构建用的配置
export default defineConfig({
  plugins: [vue(), mockApi()],
})
