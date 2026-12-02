import { test, expect } from 'vitest'
import {
  BLACK,
  WHITE,
  opponent,
  createInitialBoard,
  countStones,
  getFlips,
  hasValidMove,
} from './rules'

test('opponent', () => {
  expect(opponent(BLACK)).toBe(WHITE)
  expect(opponent(WHITE)).toBe(BLACK)
})

test('createInitialBoard', () => {
  const board = createInitialBoard()
  expect(countStones(board, BLACK)).toBe(2)
  expect(countStones(board, WHITE)).toBe(2)
})

test('getFlips', () => {
  const board = createInitialBoard()
  expect(getFlips(board, 2, 1, BLACK)).toEqual([[2, 2]])
  expect(getFlips(board, 0, 0, BLACK)).toEqual([])
  expect(getFlips(board, 2, 2, BLACK)).toEqual([])
})

test('hasValidMove', () => {
  const board = createInitialBoard()
  expect(hasValidMove(board, WHITE)).toBe(true)
  expect(hasValidMove(board, BLACK)).toBe(true)
})
