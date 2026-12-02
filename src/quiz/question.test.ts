import { describe, test, expect } from 'vitest'
import { type Question, isCorrect, previewText } from './question'

// テスト用の問題。sampleQuestions は後で中身が変わるので、テストでは使わない
const question: Question = {
  id: 'test-001',
  text: '0123456789',
  choices: ['A', 'B', 'C', 'D'],
  answerIndex: 2,
}

describe('isCorrect', () => {
  test('正解の番号を選ぶと true', () => {
    expect(isCorrect(question, 2)).toBe(true)
  })

  test.each([0, 1, 3])('不正解の番号 %i を選ぶと false', (choiceIndex) => {
    expect(isCorrect(question, choiceIndex)).toBe(false)
  })
})

describe('previewText', () => {
  test('問題文が長いときは、途中で切って … を付ける', () => {
    expect(previewText(question, 4)).toBe('0123…')
  })

  test('問題文がちょうどの長さのときは、そのまま返す', () => {
    expect(previewText(question, 10)).toBe('0123456789')
  })

  test('問題文が短いときは、そのまま返す', () => {
    expect(previewText(question, 20)).toBe('0123456789')
  })
})
