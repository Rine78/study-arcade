import { describe, test, expect } from 'vitest'
import { type Cell, BLACK, WHITE, EMPTY, createInitialBoard } from '../othello/rules'
import type { Question } from '../quiz/question'
import { listValidMoves, chooseMove, chooseAnswer } from './cpu'

// テスト用の問題。choices の数と正解の番号だけを変えられるようにする
function makeQuestion(choiceCount: number, answerIndex: number): Question {
  const choices: string[] = []
  for (let i = 0; i < choiceCount; i++) {
    choices.push(`選択肢${i}`)
  }
  return { id: 'test', text: 'テスト問題', choices, answerIndex }
}

// 置けるマスが (0,2) の1つだけの盤面(黒の手番)
function oneMoveBoard(): Cell[][] {
  const board: Cell[][] = []
  for (let i = 0; i < 4; i++) {
    board.push([EMPTY, EMPTY, EMPTY, EMPTY])
  }
  board[0][0] = BLACK
  board[0][1] = WHITE
  return board
}

// 黒しかないので、どちらも置けない盤面
function noMoveBoard(): Cell[][] {
  const board: Cell[][] = []
  for (let i = 0; i < 4; i++) {
    board.push([EMPTY, EMPTY, EMPTY, EMPTY])
  }
  board[0][0] = BLACK
  return board
}

describe('listValidMoves', () => {
  test('初期配置で黒が置けるのは4マス', () => {
    const moves = listValidMoves(createInitialBoard(), BLACK)
    // 順番は問わず、中身が一致することを確かめる
    expect(moves).toHaveLength(4)
    expect(moves).toEqual(
      expect.arrayContaining([
        [1, 2],
        [2, 1],
        [3, 4],
        [4, 3],
      ]),
    )
  })

  test('置けるマスが1つなら、そのマスだけを返す', () => {
    expect(listValidMoves(oneMoveBoard(), BLACK)).toEqual([[0, 2]])
  })

  test('置けるマスがなければ空の配列を返す', () => {
    expect(listValidMoves(noMoveBoard(), BLACK)).toEqual([])
  })
})

describe('chooseMove', () => {
  test('置けるマスが1つなら、必ずそのマスを選ぶ', () => {
    expect(chooseMove(oneMoveBoard(), BLACK)).toEqual([0, 2])
  })

  test('置けるマスがなければ null を返す', () => {
    expect(chooseMove(noMoveBoard(), BLACK)).toBeNull()
  })

  test('何度選んでも、必ず置けるマスのどれかになる', () => {
    const board = createInitialBoard()
    const moves = listValidMoves(board, BLACK)
    // ランダムなので、何度も試して外れが出ないことを確かめる
    for (let n = 0; n < 50; n++) {
      expect(moves).toContainEqual(chooseMove(board, BLACK))
    }
  })
})

describe('chooseAnswer', () => {
  test('正答率 1 なら、必ず正解を選ぶ', () => {
    const q = makeQuestion(4, 2)
    for (let n = 0; n < 50; n++) {
      expect(chooseAnswer(q, 1)).toBe(2)
    }
  })

  // 正解が先頭・途中・末尾のどこにあっても、不正解を正しく選べるか
  test.each([0, 2, 3])(
    '正答率 0 なら、正解 (%i) 以外の選択肢を選ぶ',
    (answerIndex) => {
      const q = makeQuestion(4, answerIndex)
      for (let n = 0; n < 50; n++) {
        const choice = chooseAnswer(q, 0)
        expect(choice).not.toBe(answerIndex)
        expect(choice).toBeGreaterThanOrEqual(0)
        expect(choice).toBeLessThan(4)
      }
    },
  )

  test('選択肢が2つで正答率 0 なら、必ずもう一方を選ぶ', () => {
    const q = makeQuestion(2, 0)
    for (let n = 0; n < 20; n++) {
      expect(chooseAnswer(q, 0)).toBe(1)
    }
  })
})
