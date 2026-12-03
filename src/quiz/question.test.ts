import { describe, test, expect } from 'vitest'
import {
  type Question,
  DEFAULT_PREVIEW_LENGTH,
  cellPreview,
  isCorrect,
  previewText,
  shuffleChoices,
  sourceLabel,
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

describe('sourceLabel', () => {
  test('出典がなければ null', () => {
    expect(sourceLabel(question)).toBeNull()
    expect(sourceLabel({ ...question, source: '  ' })).toBeNull()
  })

  test('先頭に「出典：」を付ける', () => {
    expect(sourceLabel({ ...question, source: '令和6年度 春期 応用情報技術者試験 午前 問1' })).toBe(
      '出典：令和6年度 春期 応用情報技術者試験 午前 問1',
    )
  })

  test('データに「出典：」や「出典:」が書いてあっても二重にしない', () => {
    expect(sourceLabel({ ...question, source: '出典：R6春 AP 午前 問1' })).toBe('出典：R6春 AP 午前 問1')
    expect(sourceLabel({ ...question, source: '出典: R6春 AP 午前 問1' })).toBe('出典：R6春 AP 午前 問1')
  })
})

describe('sourceLabel(改変の表記)', () => {
  const base = { ...question, source: 'R6春 AP 午前 問1' }

  test.each([
    ['改変なし', {}, '出典：R6春 AP 午前 問1'],
    ['内容を省略した改変', { modified: true }, '出典：R6春 AP 午前 問1（一部改変）'],
    [
      '内容付きの改変',
      { modified: true, modification: '問題文を一部省略' },
      '出典：R6春 AP 午前 問1（一部改変：問題文を一部省略）',
    ],
    [
      '内容だけ書いた改変',
      { modification: '問題文を一部省略' },
      '出典：R6春 AP 午前 問1（一部改変：問題文を一部省略）',
    ],
    [
      '入れ替えのみ',
      { choicesShuffled: true },
      '出典：R6春 AP 午前 問1（一部改変：選択肢の順番を変更）',
    ],
    [
      '改変+入れ替え',
      { modified: true, modification: '問題文を一部省略', choicesShuffled: true },
      '出典：R6春 AP 午前 問1（一部改変：問題文を一部省略、選択肢の順番を変更）',
    ],
    [
      '内容を省略した改変+入れ替え',
      { modified: true, choicesShuffled: true },
      '出典：R6春 AP 午前 問1（一部改変：選択肢の順番を変更）',
    ],
  ])('%s', (_, extra, expected) => {
    expect(sourceLabel({ ...base, ...extra })).toBe(expected)
  })

  test('出典がなければ、改変していても何も出さない', () => {
    expect(sourceLabel({ ...question, modified: true, choicesShuffled: true })).toBeNull()
  })
})

describe('shuffleChoices', () => {
  // question は choices: ['A', 'B', 'C', 'D'], answerIndex: 2(正解は 'C')
  test('正解の選択肢の文字は変わらず、選択肢の中身も同じ', () => {
    for (let n = 0; n < 200; n++) {
      const q = shuffleChoices(question)
      expect(q.choices[q.answerIndex]).toBe('C')
      expect([...q.choices].sort()).toEqual(['A', 'B', 'C', 'D'])
    }
  })

  test('並びが変わったときだけ choicesShuffled が付く', () => {
    let sawChanged = false
    for (let n = 0; n < 200; n++) {
      const q = shuffleChoices(question)
      const changed = q.choices.join() !== question.choices.join()
      expect(q.choicesShuffled).toBe(changed)
      if (changed) sawChanged = true
    }
    expect(sawChanged).toBe(true)
  })

  test('元の問題は変えない', () => {
    const original = { ...question, choices: [...question.choices] }
    shuffleChoices(original)
    expect(original).toEqual(question)
  })
})
