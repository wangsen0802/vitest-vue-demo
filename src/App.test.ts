import { describe, test, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/vue'
import App from './App.vue'

// 集成测试：渲染 App.vue，让 Header / Counter / UserList 三个【真实】组件一起工作。
// 和单元测试的区别只在「隔离边界」：模块之间不隔离（没有 stub 任何子组件），只隔离外部系统（fetch）。
// 对比 UserList.test.ts —— 同样是 mock fetch，但它只渲染一个组件，所以是单元测试。
function mockFetch(impl: () => Promise<unknown>) {
  vi.stubGlobal('fetch', vi.fn(impl))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App（集成）', () => {
  test('三个组件同屏渲染，各自的初始状态正确', async () => {
    mockFetch(async () => ({
      ok: true,
      json: async () => [{ id: 1, name: 'Alice' }],
    }))

    render(App)

    // Header：App 通过插槽传进去的文案
    expect(screen.getByText('Vitest + Vue 测试 Demo')).toBeInTheDocument()
    // Counter：App 传了 initial=0 / step=2，所以初始显示 0，按钮文案是 +2
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '+2' })).toBeInTheDocument()
    // UserList：异步加载，用 findBy* 等待
    expect(await screen.findByText('Alice')).toBeInTheDocument()
  })

  test('App 传给 Counter 的 props 真正生效：step=2，点一次 +2 应显示 2', async () => {
    mockFetch(async () => ({ ok: true, json: async () => [] }))

    render(App)

    await fireEvent.click(screen.getByRole('button', { name: '+2' }))

    expect(screen.getByText('2')).toBeInTheDocument()
  })

  test('UserList 加载失败时显示错误信息，Header 和 Counter 不受影响', async () => {
    mockFetch(async () => {
      throw new Error('Network Error')
    })

    render(App)

    expect(await screen.findByText('Network Error')).toBeInTheDocument()
    expect(screen.getByText('Vitest + Vue 测试 Demo')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
  })
})
