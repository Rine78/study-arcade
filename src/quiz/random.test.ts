import { describe, test, expect } from 'vitest'
import { randomInt, shuffle } from './random'

// 乱数は毎回結果が変わるので、何度もくり返して「必ず成り立つこと」を確かめる
const TRIALS = 1000

describe('randomInt', () => {
  test('結果はいつも min 以上 max 以下の整数', () => {
    for (let i = 0; i < TRIALS; i++) {
      const n = randomInt(1, 6)
      expect(Number.isInteger(n)).toBe(true)
      expect(n).toBeGreaterThanOrEqual(1)
      expect(n).toBeLessThanOrEqual(6)
    }
  })

  test('min と max の両方が出ることがある', () => {
    const results: number[] = []
    for (let i = 0; i < TRIALS; i++) {
      results.push(randomInt(1, 6))
    }
    expect(results).toContain(1)
    expect(results).toContain(6)
  })

  test('min と max が同じなら、その数を返す', () => {
    expect(randomInt(3, 3)).toBe(3)
  })
})

describe('shuffle', () => {
  test('中身の種類と数は変わらない', () => {
    const result = shuffle([1, 2, 3, 4, 5])
    // 並べ直して比べれば、順番に関係なく中身が同じか確かめられる
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5])
  })

  test('元の配列は変わらない', () => {
    const items = [1, 2, 3, 4, 5]
    for (let i = 0; i < TRIALS; i++) {
      shuffle(items)
    }
    expect(items).toEqual([1, 2, 3, 4, 5])
  })
})
