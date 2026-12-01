import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// 测试专用配置。
// 注意：Vitest 默认读取 vite.config.ts；一旦单独建了 vitest.config.ts，它就会【覆盖】前者，
// 所以这里的 plugins 必须重新加上 vue()，否则 .vue 单文件组件无法编译。
// （另一种做法是用 mergeConfig 把 vite.config.ts 合并进来。）
export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,                 // 注入 describe / test / expect 等全局 API
    environment: 'jsdom',          // DOM 宿主环境，没有它组件无法挂载（document is not defined）
    setupFiles: ['./test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/main.ts', 'src/env.d.ts'],   // 入口和类型声明没有逻辑；App.vue 由集成测试 App.test.ts 覆盖
    },
  },
})
