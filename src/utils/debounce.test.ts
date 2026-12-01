import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { debounce } from './debounce'

// 定时器相关逻辑用假定时器，不需要真的等待
describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('连续调用只执行最后一次', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 300)

    debounced('a')
    debounced('b')
    debounced('c')

    // 时间还没到，一次都不应执行
    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(300)

    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('c') // 只保留最后一次的参数
  })

  test('间隔超过 wait 时各执行一次', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 300)

    debounced(1)
    vi.advanceTimersByTime(300)
    debounced(2)
    vi.advanceTimersByTime(300)

    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenNthCalledWith(1, 1)
    expect(fn).toHaveBeenNthCalledWith(2, 2)
  })
})
