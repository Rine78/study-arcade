import { describe, test, expect } from 'vitest'
import { type Cell, BLACK, WHITE, EMPTY, createInitialBoard } from '../othello/rules'
import { listValidMoves, chooseMove } from './cpu'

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
