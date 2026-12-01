import { describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/vue'
import Counter from './Counter.vue'

describe('Counter', () => {
  test('默认从 0 开始，点击一次 +1', async () => {
    render(Counter)
    const button = screen.getByRole('button', { name: '+1' })
    expect(screen.getByText('0')).toBeInTheDocument()

    await fireEvent.click(button)

    expect(screen.getByText('1')).toBeInTheDocument()
  })

  test('通过 props 设置初始值和步长', () => {
    render(Counter, { props: { initial: 10, step: 2 } })

    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '+2' })).toBeInTheDocument()
  })

  test('点击时触发 change 事件并带上新值', async () => {
    const onChange = vi.fn()
    render(Counter, { props: { step: 2, onChange } })
    const button = screen.getByRole('button')

    await fireEvent.click(button)
    await fireEvent.click(button)

    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith(4)
  })
})
