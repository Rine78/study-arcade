import { describe, test, expect } from 'vitest'
import {
  type Question,
  DEFAULT_PREVIEW_LENGTH,
  cellPreview,
  isCorrect,
  previewText,
} from './question'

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

describe('cellPreview', () => {
  test('previewLength を書いていなければ、決まった文字数だけ見せる', () => {
    // question の問題文は '0123456789'
    expect(cellPreview(question)).toBe(
      `${'0123456789'.slice(0, DEFAULT_PREVIEW_LENGTH)}…`,
    )
  })

  test('previewLength を書いた問題は、その文字数だけ見せる', () => {
    expect(cellPreview({ ...question, previewLength: 3 })).toBe('012…')
  })

  test('previewLength が問題文より長ければ、全文を見せる', () => {
    expect(cellPreview({ ...question, previewLength: 30 })).toBe('0123456789')
  })
})
