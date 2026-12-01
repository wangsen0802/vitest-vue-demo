// 每个测试文件运行前都会执行。
// 引入 jest-dom 的 vitest 专用入口，给 expect 扩展 toBeInTheDocument / toHaveClass / toHaveTextContent 等匹配器，
// 并自带类型声明（tsconfig 不需要再额外加 types）。
import '@testing-library/jest-dom/vitest'

import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/vue'

// 每个用例结束后自动卸载组件，避免 DOM 残留影响后续用例
afterEach(() => {
  cleanup()
})
