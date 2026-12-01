import { describe, test, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/vue'
import UserList from './UserList.vue'

// 把全局 fetch 替换成 mock：组件级测试 + mock 接口，不依赖真实后端
function mockFetch(impl: () => Promise<unknown>) {
  vi.stubGlobal('fetch', vi.fn(impl))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('UserList', () => {
  test('请求发出后处于加载中', () => {
    // 用一个永不 resolve 的 promise 卡住请求，检查加载态
    mockFetch(() => new Promise(() => {}))

    render(UserList)

    expect(screen.getByText('加载中…')).toBeInTheDocument()
  })

  test('加载成功后渲染用户列表', async () => {
    mockFetch(async () => ({
      ok: true,
      json: async () => [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ],
    }))

    render(UserList)

    // findBy* 会自动等待异步渲染完成（底层是 waitFor + getBy*）
    expect(await screen.findByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
    expect(screen.queryByText('加载中…')).not.toBeInTheDocument()
  })

  test('接口返回空数组时显示暂无数据', async () => {
    mockFetch(async () => ({ ok: true, json: async () => [] }))

    render(UserList)

    expect(await screen.findByText('暂无数据')).toBeInTheDocument()
  })

  test('请求失败时显示错误信息', async () => {
    mockFetch(async () => {
      throw new Error('Network Error')
    })

    render(UserList)

    expect(await screen.findByText('Network Error')).toBeInTheDocument()
  })
})
