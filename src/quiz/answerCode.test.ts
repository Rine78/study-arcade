import { describe, test, expect } from 'vitest'
import { findAnswerIndex, makeAnswerCheck } from './answerCode'

const choices = ['512', '1000', '1024', '2048']

describe('makeAnswerCheck', () => {
  test('同じ id と選択肢からは、いつも同じ8文字になる', () => {
    const a = makeAnswerCheck('q1', '1024')
    expect(a).toBe(makeAnswerCheck('q1', '1024'))
    expect(a).toMatch(/^[0-9a-f]{8}$/)
  })

  test('選択肢の文字や id が違えば、違う文字列になる', () => {
    expect(makeAnswerCheck('q1', '1024')).not.toBe(makeAnswerCheck('q1', '2048'))
    expect(makeAnswerCheck('q1', '1024')).not.toBe(makeAnswerCheck('q2', '1024'))
  })

  test('正解の文字や番号がそのまま含まれない', () => {
    const check = makeAnswerCheck('q1', '1024')
    expect(check).not.toContain('1024')
  })
})

describe('findAnswerIndex', () => {
  test('answerCheck から正解の番号が分かる', () => {
    expect(findAnswerIndex('q1', choices, makeAnswerCheck('q1', '1024'))).toBe(2)
  })

  test('選択肢を並べ替えても、正解の選択肢を見つけられる', () => {
    const check = makeAnswerCheck('q1', '1024')
    expect(findAnswerIndex('q1', ['1024', '512', '2048', '1000'], check)).toBe(0)
  })

  test('一致する選択肢がなければ -1', () => {
    expect(findAnswerIndex('q1', choices, 'ffffffff')).toBe(-1)
    // 選択肢の文字が変わった場合
    expect(findAnswerIndex('q1', ['512', '1000', '1025', '2048'], makeAnswerCheck('q1', '1024'))).toBe(-1)
    // id が変わった場合
    expect(findAnswerIndex('q9', choices, makeAnswerCheck('q1', '1024'))).toBe(-1)
  })
})
