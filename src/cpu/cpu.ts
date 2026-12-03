import { canPlace, type Cell } from '../othello/rules'
import { randomInt } from '../quiz/random'

export function listValidMoves(
  board: Cell[][],
  player: Cell,
): [number, number][] {
  const result: [number, number][] = []
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (canPlace(board, i, j, player)) {
        result.push([i, j])
      }
    }
  }
  return result
}

export function chooseMove(
  board: Cell[][],
  player: Cell,
): [number, number] | null {
  const moves = listValidMoves(board, player)
  if (moves.length === 0) {
    return null
  } else {
    return moves[randomInt(0, moves.length - 1)]
  }
}
