import { type Question } from './question'
import { countStones, EMPTY, type Cell } from '../othello/rules'
import { shuffle } from './random'
import { createArithmeticQuestion } from './arithmetic'

export function assignQuestions(
  board: Cell[][],
  questions: Question[],
): (Question | null)[][] {
  const count = countStones(board, EMPTY)
  const trueQuestions = shuffle(questions)
  const allQuestions: Question[] = []
  for (let i = 0; i < count; i++) {
    if (i < trueQuestions.length) {
      allQuestions.push(trueQuestions[i])
    } else {
      allQuestions.push(createArithmeticQuestion(`calc-${i}`))
    }
  }
  const shuffledQuestions = shuffle(allQuestions)
  let next = 0
  const qboard: (Question | null)[][] = []
  for (let i = 0; i < board.length; i++) {
    const row: (Question | null)[] = []
    for (let j = 0; j < board[i].length; j++) {
      if (board[i][j] === EMPTY) {
        row.push(shuffledQuestions[next])
        next++
      } else {
        row.push(null)
      }
    }
    qboard.push(row)
  }
  return qboard
}
