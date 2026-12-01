import { describe, test, expect } from 'vitest'
import { render, screen } from '@testing-library/vue'
import Header from './Header.vue'

// 组件测试要解决两件事：怎么渲染、怎么校验（DOM 结构 / DOM 属性 / 状态变化）
describe('Header', () => {
  test('渲染出 header 元素，并带有 class 和 data-name', () => {
    render(Header)

    // 按角色找：<header> 顶级时的隐式角色是 banner
    const el = screen.getByRole('banner')
    expect(el).toBeInTheDocument()
    expect(el).toHaveClass('header')
    // data-* 是 HTML 属性，要用 toHaveAttribute；toHaveProperty 检查的是 JS 对象属性，对它不生效
    expect(el).toHaveAttribute('data-name', 'he1')
  })

  test('插槽内容正常渲染', () => {
    render(Header, { slots: { default: 'Hello Vitest' } })

    expect(screen.getByText('Hello Vitest')).toBeInTheDocument()
  })
})
