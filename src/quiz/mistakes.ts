import type { Cell } from '../othello/rules'

export const MAX_MISTAKES = 3

export function createMistakeBoard(board: Cell[][]): number[][] {
  const mistakeBoard: number[][] = []
  for (let i = 0; i < board.length; i++) {
    const row: number[] = []
    for (let j = 0; j < board[i].length; j++) {
      row.push(0)
    }
    mistakeBoard.push(row)
  }
  return mistakeBoard
}

export function addMistake(
  mistakes: number[][],
  row: number,
  col: number,
): number {
  mistakes[row][col]++
  return mistakes[row][col]
}

export function totalMistakes(mistakes: number[][]): number {
  let count = 0
  for (const r of mistakes) {
    for (const c of r) {
      count += c
    }
  }
  return count
}
