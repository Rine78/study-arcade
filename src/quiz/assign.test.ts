import { describe, test, expect } from 'vitest'
import { assignQuestions } from './assign'
import { type Question } from './question'
import { createInitialBoard } from '../othello/rules'

function makeQuestion(id: string): Question {
  return { id, text: id, choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }
}

// 4x4 の初期配置は、石が4つ・空きマスが12個
const EMPTY_COUNT = 12

describe('assignQuestions', () => {
  test('盤面と同じ形で、石があるマスは null、空きマスには問題が入る', () => {
    const board = createInitialBoard(4)
    const result = assignQuestions(board, [makeQuestion('q1')])

    expect(result.length).toBe(4)
    for (let i = 0; i < 4; i++) {
      expect(result[i].length).toBe(4)
      for (let j = 0; j < 4; j++) {
        if (board[i][j] === 'empty') {
          expect(result[i][j]).not.toBeNull()
        } else {
          expect(result[i][j]).toBeNull()
        }
      }
    }
  })

  test('問題ファイルの問題はすべて1回ずつ使われ、残りは計算問題になる', () => {
    const questions = [
      makeQuestion('q1'),
      makeQuestion('q2'),
      makeQuestion('q3'),
    ]
    const result = assignQuestions(createInitialBoard(4), questions)

    const ids: string[] = []
    for (const row of result) {
      for (const q of row) {
        if (q !== null) {
          ids.push(q.id)
        }
      }
    }
    expect(ids.length).toBe(EMPTY_COUNT)
    // filter は条件に合う要素だけを集めた新しい配列を返す
    expect(ids.filter((id) => id.startsWith('q')).sort()).toEqual([
      'q1',
      'q2',
      'q3',
    ])
    expect(ids.filter((id) => id.startsWith('calc-')).length).toBe(
      EMPTY_COUNT - 3,
    )
  })

  test('問題が空きマスより多いときは、空きマスの数だけ使う', () => {
    const questions: Question[] = []
    for (let i = 0; i < 20; i++) {
      questions.push(makeQuestion(`q${i}`))
    }
    const result = assignQuestions(createInitialBoard(4), questions)

    const ids = new Set<string>()
    for (const row of result) {
      for (const q of row) {
        if (q !== null) {
          expect(q.id.startsWith('calc-')).toBe(false)
          ids.add(q.id)
        }
      }
    }
    // 同じ問題が2つのマスに入っていない
    expect(ids.size).toBe(EMPTY_COUNT)
  })

  test('渡した問題の配列は変わらない', () => {
    const questions = [
      makeQuestion('q1'),
      makeQuestion('q2'),
      makeQuestion('q3'),
    ]
    assignQuestions(createInitialBoard(4), questions)
    expect(questions.map((q) => q.id)).toEqual(['q1', 'q2', 'q3'])
  })

  test('問題が空きマスより少ないとき、本物の問題が一番下の行に来ることもある', () => {
    // 本物の問題が上のほうの空きマスにしか入らないと、この行には一度も来ない
    let foundInLastRow = false
    for (let i = 0; i < 200; i++) {
      const result = assignQuestions(createInitialBoard(4), [
        makeQuestion('q1'),
        makeQuestion('q2'),
        makeQuestion('q3'),
      ])
      for (const q of result[3]) {
        if (q !== null && q.id.startsWith('q')) {
          foundInLastRow = true
        }
      }
    }
    expect(foundInLastRow).toBe(true)
  })

  test('問題が空きマスより多いとき、配列の後ろのほうの問題も使われることがある', () => {
    // 配列の先頭から空きマスの数だけ使う作りだと、最後の問題は一度も使われない
    const questions: Question[] = []
    for (let i = 0; i < 20; i++) {
      questions.push(makeQuestion(`q${i}`))
    }
    let lastQuestionUsed = false
    for (let i = 0; i < 200; i++) {
      const result = assignQuestions(createInitialBoard(4), questions)
      for (const row of result) {
        for (const q of row) {
          if (q !== null && q.id === 'q19') {
            lastQuestionUsed = true
          }
        }
      }
    }
    expect(lastQuestionUsed).toBe(true)
  })
})
