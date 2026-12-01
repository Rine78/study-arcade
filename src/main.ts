import './style.css'

const BOARD_SIZE = 6

type Cell = 'empty' | 'black' | 'white'
const EMPTY: Cell = 'empty'
const BLACK: Cell = 'black'
const WHITE: Cell = 'white'
const center = BOARD_SIZE / 2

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

function printBoard(board: Cell[][]): void {
  for (const row of board) {
    let line = ''
    for (const cell of row) {
      if (cell === EMPTY) {
        line += '・'
      } else if (cell === BLACK) {
        line += '●'
      } else if (cell === WHITE) {
        line += '○'
      }
    }
    console.log(line)
  }
}

function isInside(row: number, col: number): boolean {
  return row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE
}

const gameBoard: Cell[][] = createBoard(BOARD_SIZE)

gameBoard[center][center] = WHITE
gameBoard[center - 1][center] = BLACK
gameBoard[center][center - 1] = BLACK
gameBoard[center - 1][center - 1] = WHITE

printBoard(gameBoard)

console.log(isInside(0, 0))
console.log(isInside(-1, 3))
console.log(isInside(2, 6))

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <h1>Study Arcade</h1>
`
