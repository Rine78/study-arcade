import { describe, test, expect } from 'vitest'
import {
  isValidGenreId,
  parseGenreList,
  parseQuestions,
  toFileQuestion,
  validateGenreUpdates,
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

describe('validateGenreUpdates', () => {
  const current = [
    { id: 'a', name: 'A', description: '', file: 'a' },
    { id: 'b', name: 'B', description: '', file: 'b' },
  ]
  const row = (oldId: string, id = oldId, name = oldId.toUpperCase()) => ({
    oldId,
    id,
    name,
    description: '',
  })

  test('並び替え・名前の変更・id の変更は正しい', () => {
    expect(validateGenreUpdates(current, [row('b', 'b2', '新しい名前'), row('a')])).toEqual([])
  })

  test('id の入れ替えも正しい', () => {
    expect(validateGenreUpdates(current, [row('a', 'b'), row('b', 'a')])).toEqual([])
  })

  test('ジャンルが足りない・増えているときはエラー', () => {
    expect(validateGenreUpdates(current, [row('a')])).toHaveLength(1)
    expect(validateGenreUpdates(current, [row('a'), row('b'), row('c')])).toHaveLength(1)
  })

  test('id が使えない形ならエラー', () => {
    expect(validateGenreUpdates(current, [row('a', 'A B'), row('b')])).toEqual([
      '1番目: id は半角の小文字英数字と - にしてください',
    ])
  })

  test('名前が空ならエラー', () => {
    expect(validateGenreUpdates(current, [row('a'), row('b', 'b', ' ')])).toEqual([
      '2番目: 名前が空です',
    ])
  })

  test('id が重なればエラー', () => {
    expect(validateGenreUpdates(current, [row('a'), row('b', 'a')])).toEqual([
      'id が重なっています: a',
    ])
  })
})

describe('出典(source)', () => {
  test('出典は前後の空白を取り除いて残す', () => {
    const { questions } = parseQuestions([{ ...good, source: ' 令和6年度 春期 AP 午前 問1 ' }])
    expect(questions[0].source).toBe('令和6年度 春期 AP 午前 問1')
  })

  test('出典が文字でなければエラー', () => {
    expect(validateQuestion({ ...good, source: 1 })).toContain('出典は文字にしてください')
  })
})

describe('改変(modified / modification)', () => {
  test('modified: true だけでも読み込める', () => {
    const { questions } = parseQuestions([{ ...good, modified: true }])
    expect(questions[0].modified).toBe(true)
    expect(questions[0].modification).toBeUndefined()
  })

  test('内容だけ書いた場合も、改変ありになる', () => {
    const { questions } = parseQuestions([{ ...good, modification: ' 問題文を一部省略 ' }])
    expect(questions[0].modified).toBe(true)
    expect(questions[0].modification).toBe('問題文を一部省略')
  })

  test('modified が true / false でなければエラー', () => {
    expect(validateQuestion({ ...good, modified: 'yes' }).length).toBeGreaterThan(0)
  })

  test('ゲームが付ける印(choicesShuffled)は、ファイルから読み込まない', () => {
    const { questions } = parseQuestions([{ ...good, choicesShuffled: true }])
    expect(questions[0].choicesShuffled).toBeUndefined()
  })
})

describe('answerCheck(正解をそのまま書かない形)', () => {
  test('書き出した問題には answerIndex がなく、answerCheck がある', () => {
    const out = toFileQuestion({ ...good, choicesShuffled: true })
    expect(out.answerIndex).toBeUndefined()
    expect(out.choicesShuffled).toBeUndefined()
    expect(typeof out.answerCheck).toBe('string')
  })

  test('書き出したものを読み込むと、元の問題に戻る', () => {
    const full = {
      ...good,
      previewLength: 8,
      explanation: '解説',
      source: 'R6春 AP 午前 問1',
      modified: true,
      modification: '問題文を一部省略',
    }
    const { questions, errors } = parseQuestions([toFileQuestion(full)])
    expect(errors).toEqual([])
    expect(questions[0]).toEqual(full)
  })

  test('answerIndex で書いたファイルも、今までどおり読める', () => {
    expect(parseQuestions([good]).questions[0].answerIndex).toBe(2)
  })

  test('選択肢の文字を書き換えると、正解が見つからずエラーになる', () => {
    const file = toFileQuestion(good)
    const broken = { ...file, choices: ['512', '1000', '1025', '2048'] }
    const { errors } = parseQuestions([broken])
    expect(errors[0]).toContain('正解(answerCheck)に合う選択肢がありません')
  })

  test('answerCheck を使うのに id がなければエラー', () => {
    const { id: _, ...withoutId } = toFileQuestion(good)
    expect(validateQuestion(withoutId)).toContain('answerCheck を使うときは id が必要です')
  })
})
