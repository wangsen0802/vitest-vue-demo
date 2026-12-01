import { describe, test, expect } from 'vitest'
import { sum } from './sum'

// 测试思维：做一件事 → 得到结果 → 结果是否符合预期
describe('sum', () => {
  test('1 + 2 = 3', () => {
    expect(sum(1, 2)).toBe(3)
  })

  test('2 + 3 = 5', () => {
    expect(sum(2, 3)).toBe(5)
  })

  // 除了正常值，还要覆盖边界情况
  test('0 + 0 = 0', () => {
    expect(sum(0, 0)).toBe(0)
  })

  test('Infinity + Infinity = Infinity', () => {
    expect(sum(Infinity, Infinity)).toBe(Infinity)
  })

  test('负数与小数', () => {
    expect(sum(-1, 0.5)).toBe(-0.5)
  })
})

