const BOARD_SIZE = 6

export type Cell = 'empty' | 'black' | 'white'
export const EMPTY: Cell = 'empty'
export const BLACK: Cell = 'black'
export const WHITE: Cell = 'white'

const DIRECTIONS: [number, number][] = [
  [-1, 0],
  [0, -1],
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, -1],
  [-1, 1],
  [1, -1],
]

function createBoard(size: number): Cell[][] {
  const board: Cell[][] = []
  for (let i = 0; i < size; i++) {
    const row: Cell[] = []
    for (let j = 0; j < size; j++) {
      row.push(EMPTY)
    }
    board.push(row)
  }
  return board
}

function isInside(board: Cell[][], row: number, col: number): boolean {
  return row >= 0 && row < board.length && col >= 0 && col < board[0].length
}

export function opponent(player: Cell): Cell {
  return player === BLACK ? WHITE : BLACK
}

function getFlipsInDirection(
  board: Cell[][],
  row: number,
  col: number,
  dr: number,
  dc: number,
  player: Cell,
): [number, number][] {
  const flips: [number, number][] = []
  let r = row + dr
  let c = col + dc
  while (isInside(board, r, c) && board[r][c] === opponent(player)) {
    flips.push([r, c])
    r += dr
    c += dc
  }
  if (isInside(board, r, c) && board[r][c] === player) {
    return flips
  } else {
    return []
  }
}

export function getFlips(
  board: Cell[][],
  row: number,
  col: number,
  player: Cell,
): [number, number][] {
  if (board[row][col] !== EMPTY) {
    return []
  }
  const flips: [number, number][] = []
  for (const [dr, dc] of DIRECTIONS) {
    flips.push(...getFlipsInDirection(board, row, col, dr, dc, player))
  }
  return flips
}

export function hasValidMove(board: Cell[][], player: Cell): boolean {
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (getFlips(board, i, j, player).length > 0) {
        return true
      }
    }
  }
  return false
}

export function countStones(board: Cell[][], player: Cell): number {
  let count = 0
  for (const r of board) {
    for (const c of r) {
      if (c === player) {
        count++
      }
    }
  }
  return count
}

export function createInitialBoard(size: number = BOARD_SIZE): Cell[][] {
  const board = createBoard(size)
  const center = size / 2
  board[center][center] = WHITE
  board[center - 1][center] = BLACK
  board[center][center - 1] = BLACK
  board[center - 1][center - 1] = WHITE
  return board
}

export function placeStone(
  board: Cell[][],
  row: number,
  col: number,
  player: Cell,
): boolean {
  const flips = getFlips(board, row, col, player)
  if (flips.length === 0) {
    return false
  }
  board[row][col] = player
  for (const [r, c] of flips) {
    board[r][c] = player
  }
  return true
}

export function canPlace(
  board: Cell[][],
  row: number,
  col: number,
  player: Cell,
): boolean {
  return getFlips(board, row, col, player).length !== 0
}

export function isGameOver(board: Cell[][]): boolean {
  return !hasValidMove(board, BLACK) && !hasValidMove(board, WHITE)
}
