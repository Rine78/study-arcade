import { describe, test, expect } from 'vitest'
import {
  isValidGenreId,
  parseGenreList,
  parseQuestions,
  validateQuestion,
} from './validate'

// 正しい形の問題(テストごとに一部だけ変えて使う)
const good = {
  id: 'q1',
  text: '2の10乗は？',
  choices: ['512', '1000', '1024', '2048'],
  answerIndex: 2,
}

describe('validateQuestion', () => {
  test('正しい問題なら、エラーはない', () => {
    expect(validateQuestion(good)).toEqual([])
  })

  test('previewLength と explanation があっても正しい', () => {
    expect(validateQuestion({ ...good, previewLength: 8, explanation: '説明' })).toEqual([])
  })

  test('問題文が空ならエラー', () => {
    expect(validateQuestion({ ...good, text: '  ' })).toContain('問題文が空です')
  })

  test('選択肢が4つでなければエラー', () => {
    expect(validateQuestion({ ...good, choices: ['a', 'b', 'c'] })).toContain(
      '選択肢は4つ必要です',
    )
  })

  test('空の選択肢があればエラー', () => {
    expect(validateQuestion({ ...good, choices: ['a', '', 'c', 'd'] })).toContain(
      '2番目の選択肢が空です',
    )
  })

  test('同じ選択肢があればエラー', () => {
    expect(validateQuestion({ ...good, choices: ['a', 'b', 'a', 'd'] })).toContain(
      '同じ選択肢が2つ以上あります',
    )
  })

  test.each([-1, 4, 1.5, '2'])('answerIndex が %s ならエラー', (answerIndex) => {
    expect(validateQuestion({ ...good, answerIndex }).length).toBeGreaterThan(0)
  })

  test.each([0, -3, 2.5, Number.NaN])('previewLength が %s ならエラー', (previewLength) => {
    expect(validateQuestion({ ...good, previewLength })).toContain(
      '見せる文字数は1以上の整数にしてください',
    )
  })

  test('オブジェクトでなければエラー', () => {
    expect(validateQuestion('問題')).toEqual(['問題の形になっていません'])
  })
})

describe('parseQuestions', () => {
  test('正しい一覧なら、そのまま問題になる', () => {
    const { questions, errors } = parseQuestions([good])
    expect(errors).toEqual([])
    expect(questions).toEqual([good])
  })

  test('配列でなければエラー', () => {
    const { questions, errors } = parseQuestions({ questions: [good] })
    expect(questions).toEqual([])
    expect(errors).toHaveLength(1)
  })

  test('エラーには何問目かが付き、正しい問題だけが残る', () => {
    const { questions, errors } = parseQuestions([good, { ...good, text: '' }])
    expect(questions).toEqual([good])
    expect(errors).toEqual(['2問目: 問題文が空です'])
  })

  test('id がなければ番号から作り、前後の空白は取り除く', () => {
    const { questions } = parseQuestions([
      { text: ' 問題 ', choices: [' a', 'b ', 'c', 'd'], answerIndex: 0 },
    ])
    expect(questions[0]).toEqual({
      id: 'q-1',
      text: '問題',
      choices: ['a', 'b', 'c', 'd'],
      answerIndex: 0,
    })
  })

  test('知らない項目は取り除く', () => {
    const { questions } = parseQuestions([{ ...good, extra: 'x' }])
    expect(questions[0]).toEqual(good)
  })
})

describe('isValidGenreId', () => {
  test.each(['ap', 'math-basic', 'it2'])('%s は使える', (id) => {
    expect(isValidGenreId(id)).toBe(true)
  })

  test.each(['', 'AP', 'ap/x', '../x', 'genres', 'editor'])('%s は使えない', (id) => {
    expect(isValidGenreId(id)).toBe(false)
  })
})

describe('parseGenreList', () => {
  test('正しい一覧なら、そのまま使える', () => {
    const entry = { id: 'ap', name: '応用情報', description: '説明', file: 'ap' }
    expect(parseGenreList([entry])).toEqual({ genres: [entry], errors: [] })
  })

  test('形のおかしいジャンルはエラーになる', () => {
    const { genres, errors } = parseGenreList([{ id: 'ap' }])
    expect(genres).toEqual([])
    expect(errors).toHaveLength(1)
  })
})
