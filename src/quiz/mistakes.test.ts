import { describe, test, expect } from 'vitest'
import { addMistake, createMistakeBoard, totalMistakes } from './mistakes'
import { createInitialBoard } from '../othello/rules'

describe('createMistakeBoard', () => {
  test('盤面と同じ大きさで、全部 0 になる', () => {
    const mistakes = createMistakeBoard(createInitialBoard(4))
    expect(mistakes).toEqual([
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ])
  })

  test('行ごとに別の配列になっている（1マス変えても他の行は変わらない）', () => {
    const mistakes = createMistakeBoard(createInitialBoard(4))
    mistakes[0][0] = 1
    expect(mistakes[1][0]).toBe(0)
  })
})

describe('addMistake', () => {
  test('指定したマスだけ1増え、増やした後の回数を返す', () => {
    const mistakes = createMistakeBoard(createInitialBoard(4))

    expect(addMistake(mistakes, 1, 2)).toBe(1)
    expect(addMistake(mistakes, 1, 2)).toBe(2)

    expect(mistakes[1][2]).toBe(2)
    expect(totalMistakes(mistakes)).toBe(2)
  })
})

describe('totalMistakes', () => {
  test('最初は 0', () => {
    expect(totalMistakes(createMistakeBoard(createInitialBoard(4)))).toBe(0)
  })

  test('別々のマスの回数をすべて足す', () => {
    const mistakes = createMistakeBoard(createInitialBoard(4))
    addMistake(mistakes, 0, 0)
    addMistake(mistakes, 3, 3)
    addMistake(mistakes, 3, 3)
    expect(totalMistakes(mistakes)).toBe(3)
  })
})
