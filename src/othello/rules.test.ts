import { describe, test, expect } from 'vitest'
import {
  type Cell,
  BLACK,
  WHITE,
  opponent,
  createInitialBoard,
  countStones,
  getFlips,
  hasValidMove,
  placeStone,
  canPlace,
  isGameOver,
  EMPTY,
} from './rules'

function chCheck(ch: string): Cell {
  if (ch === 'B') {
    return BLACK
  } else if (ch === 'W') {
    return WHITE
  } else if (ch !== '.') {
    throw new Error(`知らない文字です: ${ch}`)
  }
  return EMPTY
}

function boardFrom(lines: string[]): Cell[][] {
  const board: Cell[][] = []
  for (const line of lines) {
    const split = line.split(' ')
    const row: Cell[] = []
    for (const ch of split) {
      row.push(chCheck(ch))
    }
    board.push(row)
  }
  return board
}

describe('boardFrom', () => {
  test('4x4 の初期配置と一致する', () => {
    // prettier-ignore
    const board = boardFrom([
      '. . . .',
      '. W B .',
      '. B W .',
      '. . . .',
    ])
    expect(board).toEqual(createInitialBoard(4))
  })

  test('知らない文字があるとエラーになる', () => {
    // 関数の中で throw されることを確かめるときは、呼び出しを () => で包んで渡す
    expect(() => boardFrom(['B X'])).toThrow()
  })
})

describe('opponent', () => {
  test('黒の相手は白、白の相手は黒', () => {
    expect(opponent(BLACK)).toBe(WHITE)
    expect(opponent(WHITE)).toBe(BLACK)
  })
})

describe('createInitialBoard', () => {
  test('6x6 の初期配置には黒と白が2個ずつある', () => {
    const board = createInitialBoard()
    expect(countStones(board, BLACK)).toBe(2)
    expect(countStones(board, WHITE)).toBe(2)
  })
})

describe('getFlips', () => {
  test('黒が (2,1) に置くと (2,2) の白が裏返る', () => {
    const board = createInitialBoard()
    expect(getFlips(board, 2, 1, BLACK)).toEqual([[2, 2]])
  })

  // 表の1行が1つのテストになる。%i にはその行の数が順に入る
  test.each([
    [0, 0], // 角。何も挟めない
    [5, 5], // 反対側の角
    [2, 2], // すでに石がある
  ])('黒は (%i, %i) に置けない', (row, col) => {
    const board = createInitialBoard()
    expect(getFlips(board, row, col, BLACK)).toEqual([])
  })
})

describe('placeStone', () => {
  test('盤の端まで続く白を裏返せる', () => {
    // prettier-ignore
    const board = boardFrom([
      'B W W .',
      '. . . .',
      '. . . .',
      '. . . .',
    ])

    const result = placeStone(board, 0, 3, BLACK)

    expect(result).toBe(true)
    // prettier-ignore
    expect(board).toEqual(boardFrom([
      'B B B B',
      '. . . .',
      '. . . .',
      '. . . .',
    ]))
  })

  test('2つの方向を同時に裏返せる', () => {
    // 右と下は挟めるが、斜めの (1,1) は空なので斜めは裏返らない
    // prettier-ignore
    const board = boardFrom([
      '. W B .',
      'W . . .',
      'B . . .',
      '. . . .',
    ])

    const result = placeStone(board, 0, 0, BLACK)

    expect(result).toBe(true)
    // prettier-ignore
    expect(board).toEqual(boardFrom([
      'B B B .',
      'B . . .',
      'B . . .',
      '. . . .',
    ]))
  })

  test('斜めの白を裏返せる', () => {
    // prettier-ignore
    const board = boardFrom([
      '. . . .',
      '. W . .',
      '. . B .',
      '. . . .',
    ])

    const result = placeStone(board, 0, 0, BLACK)

    expect(result).toBe(true)
    // prettier-ignore
    expect(board).toEqual(boardFrom([
      'B . . .',
      '. B . .',
      '. . B .',
      '. . . .',
    ]))
  })

  test('置けないときは false を返し、盤面は変わらない', () => {
    const board = createInitialBoard(4)

    const result = placeStone(board, 0, 0, BLACK)

    expect(result).toBe(false)
    // 比べる相手は新しく作る。board を別の変数に代入しただけでは同じ盤面を指すため
    expect(board).toEqual(createInitialBoard(4))
  })
})

describe('hasValidMove', () => {
  test('初期配置では、黒も白も置ける', () => {
    const board = createInitialBoard()
    expect(hasValidMove(board, BLACK)).toBe(true)
    expect(hasValidMove(board, WHITE)).toBe(true)
  })

  test('パスの場面では、白は置けず黒は置ける', () => {
    // 白が黒を挟むには黒の向こうに白が要るが、どの黒も向こう側が盤の外
    // 黒は (3,2) に置けば (3,1) の白を挟める
    // prettier-ignore
    const board = boardFrom([
      'B B B .',
      '. . . .',
      '. . . .',
      'B W . .',
    ])
    expect(hasValidMove(board, WHITE)).toBe(false)
    expect(hasValidMove(board, BLACK)).toBe(true)
  })

  test('黒しかない盤面では、どちらも置けない', () => {
    // prettier-ignore
    const board = boardFrom([
      'B B . .',
      'B . . .',
      '. . . .',
      '. . . .',
    ])
    expect(hasValidMove(board, BLACK)).toBe(false)
    expect(hasValidMove(board, WHITE)).toBe(false)
  })

  test('全部埋まっている盤面では、どちらも置けない', () => {
    // prettier-ignore
    const board = boardFrom([
      'B B W W',
      'B B W W',
      'W W B B',
      'W W B B',
    ])
    expect(hasValidMove(board, BLACK)).toBe(false)
    expect(hasValidMove(board, WHITE)).toBe(false)
  })
})

describe('canPlace', () => {
  test('挟める空きマスには置ける', () => {
    const board = createInitialBoard()
    expect(canPlace(board, 2, 1, BLACK)).toBe(true)
  })

  test.each([
    [0, 0], // 何も挟めない
    [2, 2], // すでに石がある
  ])('黒は (%i, %i) に置けない', (row, col) => {
    const board = createInitialBoard()
    expect(canPlace(board, row, col, BLACK)).toBe(false)
  })
})

describe('isGameOver', () => {
  test('初期配置では終わっていない', () => {
    expect(isGameOver(createInitialBoard())).toBe(false)
  })

  test('片方だけ置ける(パスの場面)なら終わっていない', () => {
    // prettier-ignore
    const board = boardFrom([
      'B B B .',
      '. . . .',
      '. . . .',
      'B W . .',
    ])
    expect(isGameOver(board)).toBe(false)
  })

  test('空きマスが残っていても、どちらも置けなければ終わり', () => {
    // prettier-ignore
    const board = boardFrom([
      'B B . .',
      'B . . .',
      '. . . .',
      '. . . .',
    ])
    expect(isGameOver(board)).toBe(true)
  })

  test('全部埋まっていれば終わり', () => {
    // prettier-ignore
    const board = boardFrom([
      'B B W W',
      'B B W W',
      'W W B B',
      'W W B B',
    ])
    expect(isGameOver(board)).toBe(true)
  })
})
